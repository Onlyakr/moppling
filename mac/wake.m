// One pipe tells the app's event loop that something outside its window happened.
#import <AppKit/AppKit.h>
#include <fcntl.h>
#include <unistd.h>
#include "wake.h"

static int g_pipe[2] = { -1, -1 };

void nib_wake(void) {
    // A full pipe already means "awake", so a failed write loses nothing.
    if (g_pipe[1] >= 0) (void)!write(g_pipe[1], "", 1);
}

void nib_drain(void) {
    char bin[64];
    while (g_pipe[0] >= 0 && read(g_pipe[0], bin, sizeof bin) > 0) {}
}

// Wakes at most ten times a second, and once more after the pointer stops.
static void pointer_moved(void) {
    static bool waiting;
    if (waiting) return;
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
    [NSEvent addGlobalMonitorForEventsMatchingMask:NSEventMaskMouseMoved handler:^(NSEvent *e) { (void)e; pointer_moved(); }];
    [NSEvent addLocalMonitorForEventsMatchingMask:NSEventMaskMouseMoved handler:^NSEvent *(NSEvent *e) { pointer_moved(); return e; }];
    return g_pipe[0];
}
