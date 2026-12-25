// The island window: Blood's OverlayHud can neither sit in the notch row nor take the keyboard.
#import <AppKit/AppKit.h>
#include <errno.h>
#include <stdint.h>
#include <sys/stat.h>
#include <unistd.h>

#include "wake.h"

static NSWindow *g_island;

// Global monitors do not see the pointer over Nib's own window, and Blood keeps those events to itself.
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

// Adopts the window titled `Nib` and keeps it at the top centre. Returns 1 once it has it.
int32_t nib_island_adopt(void) {
    if (g_island) return 1;
    for (NSWindow *w in NSApp.windows) {
        if ([w.title isEqualToString:@"Nib"] && [w respondsToSelector:NSSelectorFromString(@"setAllowsKey:")]) g_island = w;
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
    place();
    return 1;
}

// Lets the island take the keyboard without activating Nib, or gives the keyboard back.
void nib_island_keys(int32_t on) {
    if (!g_island) return;
    [g_island setValue:@(on != 0) forKey:@"allowsKey"];
    if (on) {
        [g_island makeKeyWindow];
        for (NSView *v in g_island.contentView.subviews) {
            if ([v conformsToProtocol:@protocol(NSTextInputClient)]) [g_island makeFirstResponder:v];
        }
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

static NSString *text_of(const uint8_t *bytes, size_t n) {
    return [[NSString alloc] initWithBytes:bytes length:n encoding:NSUTF8StringEncoding] ?: @"";
}

void nib_announce(const uint8_t *text, size_t n) {
    if (!g_island) return;
    NSAccessibilityPostNotificationWithUserInfo(g_island, NSAccessibilityAnnouncementRequestedNotification, @{
        NSAccessibilityAnnouncementKey: text_of(text, n),
        NSAccessibilityPriorityKey: @(NSAccessibilityPriorityHigh),
    });
}

// Creates `path` for the owner alone, or tightens it. Refuses a link and another user's folder.
int32_t nib_private_dir(const uint8_t *path, size_t n) {
    NSString *p = text_of(path, n);
    if (!p.isAbsolutePath) return 0;
    [NSFileManager.defaultManager createDirectoryAtPath:p.stringByDeletingLastPathComponent withIntermediateDirectories:YES attributes:nil error:nil];
    const char *c = p.fileSystemRepresentation;
    if (mkdir(c, 0700) != 0 && errno != EEXIST) return 0;
    struct stat st;
    if (lstat(c, &st) != 0 || !S_ISDIR(st.st_mode) || st.st_uid != getuid()) return 0;
    return chmod(c, 0700) == 0 ? 1 : 0;
}
