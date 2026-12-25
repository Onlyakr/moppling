// Processes that outlived their run. A command can start a new session and lose its parent, but macOS
// keeps track of the app each process came from, to know whom to name in a permission dialog.
#import <Foundation/Foundation.h>
#include <dlfcn.h>
#include <libproc.h>
#include <signal.h>
#include <unistd.h>

uint64_t nib_started(uint64_t pid);

// macOS's own helpers for Nubbin's windows and panels answer to Nubbin too. Nobody can write under /System.
static bool is_system_helper(pid_t pid) {
    char path[PROC_PIDPATHINFO_MAXSIZE];
    return proc_pidpath(pid, path, sizeof path) > 0 && strncmp(path, "/System/", 8) == 0 && (strstr(path, ".xpc/") || strstr(path, ".appex/"));
}

// Ends every process of this user that answers to process `nib`, which started at `started`.
void nib_end_strays(uint64_t nib, uint64_t started) {
    // Private, so it may go away. Then strays are missed, and nothing else changes.
    static pid_t (*responsible)(pid_t);
    static dispatch_once_t once;
    dispatch_once(&once, ^{ responsible = (pid_t (*)(pid_t))dlsym(RTLD_DEFAULT, "responsibility_get_pid_responsible_for_pid"); });
    if (!responsible || nib < 2 || nib > INT32_MAX || started == 0) return;
    // The number may belong to another program by now.
    uint64_t now = nib_started(nib);
    if (now != 0 && now != started) return;
    // First stop them all, so that none can start another, then end them. The bound only guards against
    // a program that starts others faster than they can be listed.
    for (int pass = 0; pass < 50; pass++) {
        pid_t pids[8192], found[8192];
        int n = proc_listpids(PROC_UID_ONLY, getuid(), pids, sizeof pids) / (int)sizeof(pid_t), count = 0;
        for (int i = 0; i < n; i++) {
            if (pids[i] < 2 || pids[i] == getpid() || pids[i] == (pid_t)nib || responsible(pids[i]) != (pid_t)nib) continue;
            if (nib_started((uint64_t)pids[i]) < started || is_system_helper(pids[i])) continue;
            kill(pids[i], SIGSTOP);
            found[count++] = pids[i];
        }
        if (count == 0) return;
        for (int i = 0; i < count; i++) kill(found[i], SIGKILL);
        usleep(1000);
    }
}
