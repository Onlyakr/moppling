// The island window: Blood's OverlayHud can neither sit in the notch row nor take the keyboard.
#import <AppKit/AppKit.h>
#include <stdint.h>

#include "wake.h"

static NSWindow *g_island;

// Global monitors do not see the pointer over Moppling's own window, and Blood keeps those events to itself.
@interface NibPointer : NSObject
@end
@implementation NibPointer
- (void)mouseMoved:(NSEvent *)event { (void)event; nib_pointer_moved(); }
@end

static NSScreen *island_screen(void) {
    for (NSScreen *s in NSScreen.screens) if (s.safeAreaInsets.top > 0) return s;
    return NSScreen.screens.firstObject;
}

static void place(void) {
    NSScreen *s = island_screen();
    if (!s || !g_island) return;
    NSSize size = g_island.frame.size;
    NSPoint at = NSMakePoint(round(NSMidX(s.frame) - size.width / 2), NSMaxY(s.frame) - size.height);
    if (!NSEqualPoints(at, g_island.frame.origin)) [g_island setFrameOrigin:at];
}

// Adopts the window titled `Moppling` and keeps it at the top centre. Returns 1 once it has it.
int32_t nib_island_adopt(void) {
    if (g_island) return 1;
    for (NSWindow *w in NSApp.windows) {
        if ([w.title isEqualToString:@"Moppling"] && [w respondsToSelector:NSSelectorFromString(@"setAllowsKey:")]) g_island = w;
    }
    if (!g_island) return 0;
    NSNotificationCenter *center = NSNotificationCenter.defaultCenter;
    void (^again)(NSNotification *) = ^(NSNotification *n) { (void)n; place(); };
    [center addObserverForName:NSWindowDidResizeNotification object:g_island queue:nil usingBlock:again];
    [center addObserverForName:NSWindowDidMoveNotification object:g_island queue:nil usingBlock:again];
    [center addObserverForName:NSApplicationDidChangeScreenParametersNotification object:nil queue:nil usingBlock:again];
    static NibPointer *pointer;
    pointer = [NibPointer new];
    [g_island.contentView addTrackingArea:[[NSTrackingArea alloc] initWithRect:NSZeroRect
        options:NSTrackingMouseMoved | NSTrackingActiveAlways | NSTrackingInVisibleRect owner:pointer userInfo:nil]];
    nib_spotify_watch();
    nib_accept_drops(g_island.contentView);
    place();
    return 1;
}

NSWindow *nib_island(void) { return g_island; }

// Gives the keys to the field for requests while it shows, and to Blood's own view otherwise.
void nib_island_type(void) {
    if (nib_writing()) [g_island makeFirstResponder:nib_writing()]; else nib_island_type_in_blood();
}

void nib_island_type_in_blood(void) {
    for (NSView *v in g_island.contentView.subviews) {
        if ([v conformsToProtocol:@protocol(NSTextInputClient)]) [g_island makeFirstResponder:v];
    }
}

// Lets a click on the island take the keyboard, and takes nothing now.
void nib_island_offer_keys(void) { [g_island setValue:@YES forKey:@"allowsKey"]; }

// Lets the island take the keyboard without activating Moppling, or gives the keyboard back.
void nib_island_keys(int32_t on) {
    if (!g_island) return;
    [g_island setValue:@(on != 0) forKey:@"allowsKey"];
    if (on) {
        [g_island makeKeyWindow];
        nib_island_type();
    } else if (g_island.isKeyWindow) {
        [g_island orderOut:nil];
        [g_island orderFrontRegardless];
    }
}

// The width of the notch and the height of its row, or zeros on a display without one.
void nib_notch(float *width, float *height) {
    NSScreen *s = island_screen();
    *height = (float)s.safeAreaInsets.top;
    *width = *height > 0 ? (float)(s.frame.size.width - s.auxiliaryTopLeftArea.size.width - s.auxiliaryTopRightArea.size.width) : 0;
}

// The pointer, measured right and down from the top centre of the island's display.
void nib_pointer(float *x, float *y) {
    NSRect f = island_screen().frame;
    NSPoint p = NSEvent.mouseLocation;
    *x = (float)(p.x - NSMidX(f));
    *y = (float)(NSMaxY(f) - p.y);
}

int32_t nib_reduce_motion(void) { return NSWorkspace.sharedWorkspace.accessibilityDisplayShouldReduceMotion ? 1 : 0; }

NSString *nib_text(const uint8_t *bytes, size_t n) {
    // NSString's own initializer drops a leading byte order mark, and every offset after it would be wrong.
    return CFBridgingRelease(CFStringCreateWithBytes(NULL, bytes, (CFIndex)n, kCFStringEncodingUTF8, false)) ?: @"";
}

void nib_announce(const uint8_t *text, size_t n) {
    if (!g_island) return;
    NSAccessibilityPostNotificationWithUserInfo(g_island, NSAccessibilityAnnouncementRequestedNotification, @{
        NSAccessibilityAnnouncementKey: nib_text(text, n),
        NSAccessibilityPriorityKey: @(NSAccessibilityPriorityHigh),
    });
}
