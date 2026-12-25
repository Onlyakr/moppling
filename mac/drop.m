// Files dropped on the island.
#import <AppKit/AppKit.h>
#include "wake.h"

static NSMutableArray<NSString *> *g_dropped;

// Covers the island and takes only drags. Clicks go through to Blood's view.
@interface NibDrop : NSView
@end
@implementation NibDrop
- (NSView *)hitTest:(NSPoint)point { (void)point; return nil; }
- (NSDragOperation)draggingEntered:(id<NSDraggingInfo>)info { (void)info; return NSDragOperationCopy; }
- (BOOL)performDragOperation:(id<NSDraggingInfo>)info {
    NSArray<NSURL *> *urls = [info.draggingPasteboard readObjectsForClasses:@[ NSURL.class ] options:@{ NSPasteboardURLReadingFileURLsOnlyKey: @YES }];
    for (NSURL *u in urls) if (u.path) [g_dropped addObject:u.path];
    nib_wake();
    return urls.count > 0;
}
@end

void nib_accept_drops(NSView *content) {
    g_dropped = [NSMutableArray new];
    NibDrop *d = [[NibDrop alloc] initWithFrame:content.bounds];
    d.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    [d registerForDraggedTypes:@[ NSPasteboardTypeFileURL ]];
    [content addSubview:d];
}

// Writes the next dropped path and forgets it. Returns its length, or -1 when there is none.
int64_t nib_dropped_file(uint8_t *out, size_t cap) {
    while (g_dropped.count) {
        const char *s = g_dropped.firstObject.fileSystemRepresentation;
        size_t n = strlen(s);
        if (n <= cap) memcpy(out, s, n);
        [g_dropped removeObjectAtIndex:0];
        if (n <= cap) return (int64_t)n;
    }
    return -1;
}
