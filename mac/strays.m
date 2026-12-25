// Processes that outlived their run. A command can start a new session and lose its parent, but macOS
// keeps track of the app each process came from, to know whom to name in a permission dialog.
#import <Foundation/Foundation.h>
#include <dlfcn.h>
#include <libproc.h>
#include <signal.h>
#include <unistd.h>

void nib_end_strays(uint64_t nib) {
    // Private, so it may go away. Then strays are missed, and nothing else changes.
    static pid_t (*responsible)(pid_t);
    static dispatch_once_t once;
    dispatch_once(&once, ^{ responsible = (pid_t (*)(pid_t))dlsym(RTLD_DEFAULT, "responsibility_get_pid_responsible_for_pid"); });
    if (!responsible || nib < 2 || nib > INT32_MAX) return;
    // Twice, because a process can start another while the list is read.
    for (int pass = 0; pass < 2; pass++) {
        pid_t pids[8192];
        int n = proc_listpids(PROC_UID_ONLY, getuid(), pids, sizeof pids) / (int)sizeof(pid_t);
        for (int i = 0; i < n; i++) {
            if (pids[i] < 2 || pids[i] == getpid() || responsible(pids[i]) != (pid_t)nib) continue;
            char path[PROC_PIDPATHINFO_MAXSIZE];
            // macOS's own helpers for Nib's windows and panels answer to Nib too.
            if (proc_pidpath(pids[i], path, sizeof path) > 0 && (strstr(path, ".xpc/") || strstr(path, ".appex/"))) continue;
            kill(pids[i], SIGKILL);
        }
    }
}
