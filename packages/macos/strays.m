// Processes that outlived their run. A command can start a new session and lose its parent, but macOS
// keeps track of the app each process came from, to know whom to name in a permission dialog.
#import <Foundation/Foundation.h>
#include <dlfcn.h>
#include <libproc.h>
#include <limits.h>
#include <signal.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

uint64_t nib_started(uint64_t pid);

// macOS's own helpers for Moppling's windows and panels answer to Moppling too. Nobody can write under /System.
static bool is_system_helper(pid_t pid) {
    char path[PROC_PIDPATHINFO_MAXSIZE];
    return proc_pidpath(pid, path, sizeof path) > 0 && strncmp(path, "/System/", 8) == 0 && (strstr(path, ".xpc/") || strstr(path, ".appex/"));
}

// macOS's word for which app a process came from. Private, so it may go away. Then strays are missed, and nothing else changes.
static pid_t came_from(pid_t pid) {
    static pid_t (*responsible)(pid_t);
    static dispatch_once_t once;
    dispatch_once(&once, ^{ responsible = (pid_t (*)(pid_t))dlsym(RTLD_DEFAULT, "responsibility_get_pid_responsible_for_pid"); });
    return responsible ? responsible(pid) : 0;
}

static bool is_below(pid_t pid, pid_t above) {
    for (int i = 0; i < 64 && pid > 1; i++) {
        struct proc_bsdinfo info;
        if (proc_pidinfo(pid, PROC_PIDTBSDINFO, 0, &info, sizeof info) != sizeof info) return false;
        pid = (pid_t)info.pbi_ppid;
        if (pid == above) return true;
    }
    return false;
}

// Ends every process of this user that `is_one` picks.
static void sweep(bool (^is_one)(pid_t)) {
    // First stop them all, so that none can start another, then end them. The bound only guards against
    // a program that starts others faster than they can be listed.
    for (int pass = 0; pass < 50; pass++) {
        pid_t pids[8192], found[8192];
        int n = proc_listpids(PROC_UID_ONLY, getuid(), pids, sizeof pids) / (int)sizeof(pid_t), count = 0;
        for (int i = 0; i < n; i++) {
            if (pids[i] < 2 || pids[i] == getpid() || !is_one(pids[i]) || is_system_helper(pids[i])) continue;
            kill(pids[i], SIGSTOP);
            found[count++] = pids[i];
        }
        if (count == 0) return;
        for (int i = 0; i < count; i++) kill(found[i], SIGKILL);
        usleep(1000);
    }
}

// Ends every process of this user that answers to process `nib`, which started at `started`.
void nib_end_strays(uint64_t nib, uint64_t started) {
    if (nib < 2 || nib > INT32_MAX || started == 0) return;
    // The number may belong to another program by now.
    uint64_t now = nib_started(nib);
    if (now != 0 && now != started) return;
    sweep(^bool(pid_t p) { return p != (pid_t)nib && came_from(p) == (pid_t)nib && nib_started((uint64_t)p) >= started; });
}

// Ends what the commands of run `run` left running: all that came from Moppling or from the run, apart from the run itself
// and the program at `helper` that it started.
void nib_end_commands(uint64_t run, const uint8_t *helper, uint64_t len) {
    char kept[PROC_PIDPATHINFO_MAXSIZE] = { 0 }, real[PATH_MAX] = { 0 };
    if (run < 2 || run > INT32_MAX || len >= sizeof kept) return;
    memcpy(kept, helper, len);
    const char *keep = len > 0 && realpath(kept, real) ? real : "";
    sweep(^bool(pid_t p) {
        if (p == (pid_t)run || (came_from(p) != getpid() && !is_below(p, (pid_t)run))) return false;
        char path[PROC_PIDPATHINFO_MAXSIZE];
        return !(*keep && proc_pidpath(p, path, sizeof path) > 0 && strcmp(path, keep) == 0);
    });
}
