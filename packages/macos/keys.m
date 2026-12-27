// Recording a shortcut: the keys go to Moppling's settings and nowhere else.
#import <AppKit/AppKit.h>
#include "wake.h"

typedef struct { uint32_t held, code; } nib_keys;

static id g_monitor;
static uint32_t g_held;
static nib_keys g_pressed;
static bool g_has;

static uint32_t held(NSEventModifierFlags f) {
    return (f & NSEventModifierFlagControl ? 1u : 0) | (f & NSEventModifierFlagOption ? 2u : 0) | (f & NSEventModifierFlagShift ? 4u : 0) | (f & NSEventModifierFlagCommand ? 8u : 0);
}

// Blood keeps the keys of its own view to itself, and passes on those of any other.
@interface NibKeys : NSView
@end
@implementation NibKeys
- (NSView *)hitTest:(NSPoint)point { (void)point; return nil; }
- (BOOL)acceptsFirstResponder { return YES; }
- (BOOL)isAccessibilityElement { return NO; }
@end

static NibKeys *g_view;
static NSTimer *g_timer;

// Only while Moppling has the keyboard: what is held in another app is not Moppling's business.
static void look(void) {
    NSWindow *island = g_view.window;
    if (!island.isKeyWindow) return;
    // A click elsewhere in the island gives the keys back to Blood.
    if (island.firstResponder != g_view) [island makeFirstResponder:g_view];
    uint32_t now = held(NSEvent.modifierFlags);
    if (now == g_held) return;
    g_held = now;
    nib_wake();
}

// Sees only events macOS already sends to Moppling, so it needs no permission and hears no other app.
void nib_record_keys(int32_t on) {
    if (g_monitor) [NSEvent removeMonitor:g_monitor];
    [g_timer invalidate];
    g_monitor = g_timer = nil;
    g_held = 0;
    g_has = false;
    NSWindow *island = nib_island();
    if (g_view.window.firstResponder == g_view) nib_island_type();
    [g_view removeFromSuperview];
    g_view = nil;
    if (!on || !island) return;
    g_view = [[NibKeys alloc] initWithFrame:NSZeroRect];
    [island.contentView addSubview:g_view];
    [island makeFirstResponder:g_view];
    g_monitor = [NSEvent addLocalMonitorForEventsMatchingMask:NSEventMaskKeyDown handler:^NSEvent *(NSEvent *e) {
        if (!e.isARepeat && !g_has) {
            g_pressed = (nib_keys){ held(e.modifierFlags), e.keyCode };
            g_has = true;
            nib_wake();
        }
        // Command Q must be recorded, not obeyed.
        return nil;
    }];
    // Blood passes on no change of the held keys at all.
    g_timer = [NSTimer scheduledTimerWithTimeInterval:0.05 repeats:YES block:^(NSTimer *t) { (void)t; look(); }];
}

// Returns 1 and the keys once for each press, or 0 and what is held now.
int32_t nib_recorded(nib_keys *keys) {
    *keys = g_has ? g_pressed : (nib_keys){ g_held, 0 };
    bool had = g_has;
    g_has = false;
    return had ? 1 : 0;
}
