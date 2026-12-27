// One pipe tells the app's event loop that something outside its window happened.
#import <AppKit/AppKit.h>
#include <fcntl.h>
#include <libproc.h>
#include <signal.h>
#include <time.h>
#include <unistd.h>
#include "wake.h"

static int g_pipe[2] = { -1, -1 };
static bool g_following;
static bool g_quitting;

int32_t nib_quitting(void) { return g_quitting; }

// Microseconds since 1970 when process `pid` started, or 0 when there is none.
uint64_t nib_started(uint64_t pid) {
    struct proc_bsdinfo info;
    if (pid < 2 || pid > INT32_MAX || proc_pidinfo((int)pid, PROC_PIDTBSDINFO, 0, &info, sizeof info) != sizeof info) return 0;
    return info.pbi_start_tvsec * USEC_PER_SEC + info.pbi_start_tvusec;
}

// Kills the process group `pid` leads, unless another process has taken the number since.
void nib_end_leftover(uint64_t pid, uint64_t started) {
    if (started != 0 && nib_started(pid) == started && getpgid((pid_t)pid) == (pid_t)pid) kill(-(pid_t)pid, SIGKILL);
}

void nib_follow_pointer(int32_t on) { g_following = on != 0; }

uint64_t nib_worked_ns(void) { return clock_gettime_nsec_np(CLOCK_THREAD_CPUTIME_ID); }

static void noted(int n) { (void)n; }

// Unlike the uptime clocks, this one goes on while the Mac sleeps.
uint64_t nib_steady_ms(void) { return clock_gettime_nsec_np(CLOCK_MONOTONIC_RAW) / NSEC_PER_MSEC; }

void nib_wake(void) {
    // A full pipe already means "awake", so a failed write loses nothing.
    if (g_pipe[1] >= 0) (void)!write(g_pipe[1], "", 1);
}

void nib_drain(void) {
    char bin[64];
    while (g_pipe[0] >= 0 && read(g_pipe[0], bin, sizeof bin) > 0) {}
}

// Wakes at most ten times a second, and once more after the pointer stops.
void nib_pointer_moved(void) {
    static bool waiting;
    if (waiting || !g_following) return;
    waiting = true;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 100 * NSEC_PER_MSEC), dispatch_get_main_queue(), ^{
        waiting = false;
        nib_wake();
    });
}

int32_t nib_wake_fd(void) {
    if (g_pipe[0] >= 0) return g_pipe[0];
    if (pipe(g_pipe) != 0) return -1;
    for (int i = 0; i < 2; i++) {
        fcntl(g_pipe[i], F_SETFL, O_NONBLOCK);
        fcntl(g_pipe[i], F_SETFD, FD_CLOEXEC);
    }
    // Asked to quit, Moppling ends its run first. The default would leave it behind.
    static NSMutableArray *signals;
    signals = [NSMutableArray new];
    for (NSNumber *n in @[ @SIGTERM, @SIGINT, @SIGHUP ]) {
        // Not SIG_IGN: a child would inherit that, and Stop could not interrupt it.
        signal(n.intValue, noted);
        dispatch_source_t s = dispatch_source_create(DISPATCH_SOURCE_TYPE_SIGNAL, (uintptr_t)n.intValue, 0, dispatch_get_main_queue());
        dispatch_source_set_event_handler(s, ^{ g_quitting = true; nib_wake(); });
        dispatch_resume(s);
        [signals addObject:s];
    }
    [NSEvent addGlobalMonitorForEventsMatchingMask:NSEventMaskMouseMoved handler:^(NSEvent *e) { (void)e; nib_pointer_moved(); }];
    return g_pipe[0];
}
