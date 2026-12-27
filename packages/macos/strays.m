// Processes that outlived their run. A command can start a new session and lose its parent, but macOS
// keeps track of the app each process came from, to know whom to name in a permission dialog.
#import <Foundation/Foundation.h>
#include <dlfcn.h>
#include <libgen.h>
#include <libproc.h>
#include <limits.h>
#include <signal.h>
#include <stdlib.h>
#include <string.h>
#include <sys/proc.h>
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

// Whether `pid` is in a sandbox that may write in `folder` and not beside it. A process cannot leave its sandbox, and only
// the rules of a run name that folder. Without the second half this would pick macOS's own agents, many of which may
// write in half the home folder. -1 when macOS cannot say.
static int is_walled_in(pid_t pid, const char *folder) {
    static int (*check)(pid_t, const char *, int, ...);
    static dispatch_once_t once;
    dispatch_once(&once, ^{ check = (int (*)(pid_t, const char *, int, ...))dlsym(RTLD_DEFAULT, "sandbox_check"); });
    enum { kQuiet = 0x40000000, kPath = 1 };
    if (!check) return -1;
    if (check(pid, NULL, kQuiet) != 1 || check(pid, "file-write-data", kPath | kQuiet, folder) != 0) return 0;
    char beside[PATH_MAX];
    return dirname_r(folder, beside) && check(pid, "file-write-data", kPath | kQuiet, beside) == 1;
}

// macOS tells nothing about one that ended, though it stays listed until its parent looks.
static bool is_over(pid_t pid) {
    struct proc_bsdinfo info;
    return proc_pidinfo(pid, PROC_PIDTBSDINFO, 0, &info, sizeof info) != sizeof info || info.pbi_status == SZOMB;
}

static bool has(const pid_t *list, int count, pid_t pid) {
    for (int i = 0; i < count; i++) if (list[i] == pid) return true;
    return false;
}

// Ends every process of this user that `is_one` picks. True only after two looks in a row that found none and missed none:
// one that ended since the list was made may have started another that is not on it.
static bool sweep(bool (^is_one)(pid_t)) {
    enum { kMost = 8192 };
    pid_t over[kMost];
    int over_count = 0, clean = 0;
    // First stop them all, so that none can start another, then end them. The bound only guards against
    // a program that starts others faster than they can be listed.
    for (int pass = 0; pass < 50; pass++) {
        pid_t pids[kMost], found[kMost], ended[kMost];
        int n = proc_listpids(PROC_UID_ONLY, getuid(), pids, sizeof pids) / (int)sizeof(pid_t), count = 0, ended_count = 0;
        if (n <= 0) return false;
        // A full list may be cut short. What is on it still ends, and makes room.
        bool missed = n >= kMost;
        for (int i = 0; i < n; i++) {
            if (pids[i] < 2 || pids[i] == getpid()) continue;
            bool picked = !is_over(pids[i]) && is_one(pids[i]);
            // Asked last, because one that ends while it is looked at looks like nobody's.
            if (!picked && is_over(pids[i])) {
                ended[ended_count++] = pids[i];
                missed |= !has(over, over_count, pids[i]);
            }
            if (!picked || is_system_helper(pids[i])) continue;
            kill(pids[i], SIGSTOP);
            found[count++] = pids[i];
        }
        for (int i = 0; i < count; i++) kill(found[i], SIGKILL);
        memcpy(over, ended, sizeof ended);
        over_count = ended_count;
        clean = count == 0 && !missed ? clean + 1 : 0;
        if (clean == 2) return true;
        if (clean == 0) usleep(1000);
    }
    return false;
}

// Ends every process of this user that answers to process `nib`, which started at `started`.
void nib_end_strays(uint64_t nib, uint64_t started) {
    if (nib < 2 || nib > INT32_MAX || started == 0) return;
    // The number may belong to another program by now.
    uint64_t now = nib_started(nib);
    if (now != 0 && now != started) return;
    sweep(^bool(pid_t p) { return p != (pid_t)nib && came_from(p) == (pid_t)nib && nib_started((uint64_t)p) >= started; });
}

static bool as_path(const uint8_t *text, uint64_t len, char out[PATH_MAX]) {
    char given[PATH_MAX] = { 0 };
    if (len == 0 || len >= sizeof given) return false;
    memcpy(given, text, len);
    return realpath(given, out) != NULL;
}

// Ends what the commands of run `run` left running: all that came from Moppling or from the run, and all that sits in a
// sandbox which may write in `folder` and not beside it, apart from the run itself and the program at `helper` that it started.
// Returns 1 only when nothing of the kind is left.
int32_t nib_end_commands(uint64_t run, const uint8_t *helper, uint64_t helper_len, const uint8_t *folder, uint64_t folder_len) {
    char keep_path[PATH_MAX] = { 0 }, tmp_path[PATH_MAX] = { 0 };
    const char *keep = keep_path, *tmp = tmp_path;
    if (run < 2 || run > INT32_MAX || !as_path(folder, folder_len, tmp_path) || is_walled_in(getpid(), tmp) < 0) return 0;
    bool kept = as_path(helper, helper_len, keep_path);
    return sweep(^bool(pid_t p) {
        if (p == (pid_t)run || (came_from(p) != getpid() && !is_below(p, (pid_t)run) && is_walled_in(p, tmp) != 1)) return false;
        char path[PROC_PIDPATHINFO_MAXSIZE];
        return !(kept && is_walled_in(p, tmp) != 1 && proc_pidpath(p, path, sizeof path) > 0 && strcmp(path, keep) == 0);
    });
}
