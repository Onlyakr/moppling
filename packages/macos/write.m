// The field for the next request. Blood's own field holds one line, and macOS knows how to write many, in any language.
#import <AppKit/AppKit.h>
#include "wake.h"

enum { CHANGED = 1, SEND, ESCAPE, PAGE_UP, PAGE_DOWN, TALK, HUSH, LEAVE, LEAVE_BACK, RECALL, NEW_CHAT, HERE };
static const CGFloat LINE = 22;
static const unsigned short F5 = 96;

static NSMutableArray<NSNumber *> *g_events;
static NSMutableArray<NSData *> *g_pictures;
static NSMutableArray<NSString *> *g_sent;

static bool g_talking;

static void tell(int what) {
    if (!g_events) g_events = [NSMutableArray new];
    [g_events addObject:@(what)];
    nib_wake();
}

// A key that comes up elsewhere must not leave the microphone open.
static void hush(void) { if (g_talking) tell(HUSH); g_talking = false; }

void nib_field_submit(void);

@interface NibText : NSTextView
@end
@implementation NibText
- (void)drawRect:(NSRect)r {
    [super drawRect:r];
    if (self.string.length || self.hasMarkedText) return;
    [@"Ask anything" drawAtPoint:NSMakePoint(0, 2) withAttributes:@{ NSFontAttributeName: self.font, NSForegroundColorAttributeName: [NSColor colorWithWhite:0.647 alpha:1] }];
}
- (void)updateDragTypeRegistration { [self unregisterDraggedTypes]; }
- (BOOL)becomeFirstResponder { tell(HERE); return [super becomeFirstResponder]; }
- (BOOL)resignFirstResponder { hush(); return [super resignFirstResponder]; }
- (void)keyDown:(NSEvent *)e {
    if (e.keyCode == F5) { if (!e.isARepeat) { g_talking = true; tell(TALK); } return; }
    [super keyDown:e];
}
- (void)keyUp:(NSEvent *)e { if (e.keyCode == F5) hush(); else [super keyUp:e]; }
- (BOOL)performKeyEquivalent:(NSEvent *)e {
    NSEventModifierFlags held = e.modifierFlags & NSEventModifierFlagDeviceIndependentFlagsMask;
    // By its place on the keyboard, so it works in a Thai layout too.
    if (held == NSEventModifierFlagCommand && e.keyCode == 45) { tell(NEW_CHAT); return YES; }
    return [super performKeyEquivalent:e];
}
- (void)doCommandBySelector:(SEL)s {
    if (s == @selector(insertNewline:)) {
        // While Shift or Option is held, Return starts a line.
        if (NSApp.currentEvent.modifierFlags & (NSEventModifierFlagShift | NSEventModifierFlagOption)) [self insertNewlineIgnoringFieldEditor:nil]; else nib_field_submit();
    } else if (s == @selector(cancelOperation:) || s == @selector(complete:)) tell(ESCAPE);
    else if (s == @selector(insertTab:)) tell(LEAVE);
    else if (s == @selector(insertBacktab:)) tell(LEAVE_BACK);
    else if (s == @selector(scrollPageUp:) || s == @selector(pageUp:)) tell(PAGE_UP);
    else if (s == @selector(scrollPageDown:) || s == @selector(pageDown:)) tell(PAGE_DOWN);
    else if (s == @selector(moveUp:) && self.string.length == 0) tell(RECALL);
    else [super doCommandBySelector:s];
}
// Without this, Paste is off while the clipboard holds no words.
- (BOOL)validateUserInterfaceItem:(id<NSValidatedUserInterfaceItem>)item { return item.action == @selector(paste:) || [super validateUserInterfaceItem:item]; }
- (void)paste:(id)sender {
    NSPasteboard *b = NSPasteboard.generalPasteboard;
    NSArray<NSURL *> *files = [b readObjectsForClasses:@[ NSURL.class ] options:@{ NSPasteboardURLReadingFileURLsOnlyKey: @YES }];
    if (files.count) {
        for (NSURL *u in files) nib_add_file(u.path);
        nib_wake();
        return;
    }
    // Words win over a picture of them, which some apps copy along.
    if (![b availableTypeFromArray:@[ NSPasteboardTypeString ]]) {
        NSData *picture = [b dataForType:NSPasteboardTypePNG] ?: [b dataForType:NSPasteboardTypeTIFF];
        if (picture) {
            if (!g_pictures) g_pictures = [NSMutableArray new];
            if (g_pictures.count < 8) [g_pictures addObject:picture];
            nib_wake();
            return;
        }
    }
    [self pasteAsPlainText:sender];
}
@end

@interface NibWriting : NSObject <NSTextViewDelegate>
@end
@implementation NibWriting
- (void)textDidChange:(NSNotification *)n { (void)n; tell(CHANGED); }
@end

static NSScrollView *g_scroll;
static NibText *g_text;
static NibWriting *g_delegate;

static NSDictionary *style(void) {
    NSMutableParagraphStyle *p = [NSMutableParagraphStyle new];
    // Room for marks stacked above and below Thai letters.
    p.minimumLineHeight = p.maximumLineHeight = LINE;
    return @{ NSFontAttributeName: [NSFont systemFontOfSize:14], NSForegroundColorAttributeName: NSColor.whiteColor, NSParagraphStyleAttributeName: p, NSBaselineOffsetAttributeName: @2 };
}

static void make(NSView *content) {
    g_scroll = [[NSScrollView alloc] initWithFrame:NSMakeRect(0, 0, 100, LINE)];
    g_scroll.drawsBackground = NO;
    g_scroll.hasVerticalScroller = YES;
    g_scroll.autohidesScrollers = YES;
    g_scroll.scrollerStyle = NSScrollerStyleOverlay;
    g_scroll.appearance = [NSAppearance appearanceNamed:NSAppearanceNameDarkAqua];
    g_text = [[NibText alloc] initWithFrame:g_scroll.bounds];
    g_delegate = [NibWriting new];
    g_text.delegate = g_delegate;
    g_text.drawsBackground = NO;
    g_text.richText = NO;
    g_text.allowsUndo = YES;
    g_text.insertionPointColor = NSColor.whiteColor;
    g_text.textContainerInset = NSZeroSize;
    g_text.textContainer.lineFragmentPadding = 0;
    g_text.verticallyResizable = YES;
    g_text.autoresizingMask = NSViewWidthSizable;
    // A request can be a command. macOS must not improve its quotes and dashes.
    g_text.automaticQuoteSubstitutionEnabled = g_text.automaticDashSubstitutionEnabled = g_text.automaticTextReplacementEnabled = NO;
    g_text.automaticSpellingCorrectionEnabled = g_text.continuousSpellCheckingEnabled = NO;
    g_text.font = [NSFont systemFontOfSize:14];
    g_text.typingAttributes = style();
    g_text.accessibilityLabel = @"Ask anything";
    g_scroll.documentView = g_text;
    g_scroll.hidden = YES;
    // Under the view that takes dropped files, over everything Blood draws.
    [content addSubview:g_scroll positioned:NSWindowBelow relativeTo:content.subviews.lastObject];
}

NSView *nib_writing(void) { return g_scroll && !g_scroll.hidden ? g_text : nil; }

// Puts the field `x`, `y` from the island's top left corner. `seen` is 0 while the shape around it still moves.
void nib_field_show(float x, float y, float w, float h, int32_t seen) {
    NSView *content = nib_island().contentView;
    if (!content) return;
    if (!g_scroll) make(content);
    CGFloat top = content.isFlipped ? y : NSHeight(content.bounds) - y - h;
    NSRect at = NSMakeRect(x, top, w, h);
    g_scroll.autoresizingMask = content.isFlipped ? NSViewMaxYMargin : NSViewMinYMargin;
    if (!NSEqualRects(at, g_scroll.frame)) {
        g_scroll.frame = at;
        [g_text scrollRangeToVisible:g_text.selectedRange];
    }
    if (g_scroll.hidden) {
        g_scroll.alphaValue = 0;
        g_scroll.hidden = NO;
        nib_island_type();
    }
    CGFloat alpha = seen ? 1 : 0;
    if (g_scroll.alphaValue != alpha) {
        [NSAnimationContext runAnimationGroup:^(NSAnimationContext *c) {
            c.duration = seen && !NSWorkspace.sharedWorkspace.accessibilityDisplayShouldReduceMotion ? 0.12 : 0;
            g_scroll.animator.alphaValue = alpha;
        }];
    }
}

void nib_field_hide(void) {
    if (!g_scroll || g_scroll.hidden) return;
    g_scroll.hidden = YES;
    nib_island_type();
}

// Gives the field the keyboard, or gives it to Blood.
void nib_field_focus(int32_t on) {
    if (!g_scroll || g_scroll.hidden) return;
    if (on) { if (nib_island().firstResponder != g_text) [nib_island() makeFirstResponder:g_text]; }
    else nib_island_type_in_blood();
}

int32_t nib_field_event(void) {
    if (!g_events.count) return 0;
    int32_t e = g_events.firstObject.intValue;
    [g_events removeObjectAtIndex:0];
    return e;
}

uint32_t nib_field_rows(void) {
    if (!g_text) return 1;
    NSLayoutManager *m = g_text.layoutManager;
    [m ensureLayoutForTextContainer:g_text.textContainer];
    return (uint32_t)MAX(1, lround(NSMaxY([m usedRectForTextContainer:g_text.textContainer]) / LINE));
}

static NSData *g_read;

// Keeps the text as it is now and returns its length. `nib_field_take` writes that.
int64_t nib_field_read(void) {
    g_read = [g_text.string dataUsingEncoding:NSUTF8StringEncoding] ?: NSData.data;
    return (int64_t)g_read.length;
}
void nib_field_take(uint8_t *out, size_t cap) { [g_read getBytes:out length:cap]; g_read = nil; }

// Replaces the text, with the cursor at its end. The old text cannot come back through Undo.
void nib_field_write(const uint8_t *text, size_t n) {
    if (!g_text) return;
    [g_text unmarkText];
    [g_text.textStorage setAttributedString:[[NSAttributedString alloc] initWithString:nib_text(text, n) attributes:style()]];
    g_text.typingAttributes = style();
    g_text.selectedRange = NSMakeRange(g_text.string.length, 0);
    [g_text scrollRangeToVisible:g_text.selectedRange];
    [g_text.undoManager removeAllActions];
    g_text.needsDisplay = YES;
}

// Takes the words out of the field and hands them over. What is typed after this belongs to the next request.
void nib_field_submit(void) {
    [g_text unmarkText];
    NSString *words = [g_text.string copy];
    if (![words stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet].length) return;
    if (!g_sent) g_sent = [NSMutableArray new];
    [g_sent addObject:words];
    nib_field_write((const uint8_t *)"", 0);
    tell(SEND);
}

// Makes the next words handed over ready for `nib_field_take`. Returns their length.
int64_t nib_field_sent(void) {
    if (!g_sent.count) return 0;
    g_read = [g_sent.firstObject dataUsingEncoding:NSUTF8StringEncoding];
    [g_sent removeObjectAtIndex:0];
    return (int64_t)g_read.length;
}

// Makes the next pasted picture ready for `nib_picture_take`. Returns its length, 0 for one that is no picture, or -1.
int64_t nib_pasted_picture(void) {
    if (!g_pictures.count) return -1;
    NSData *d = g_pictures.firstObject;
    [g_pictures removeObjectAtIndex:0];
    int64_t n = nib_picture_make(d.bytes, d.length);
    return n < 0 ? 0 : n;
}

void nib_copy(const uint8_t *text, size_t n) {
    [NSPasteboard.generalPasteboard clearContents];
    [NSPasteboard.generalPasteboard setString:nib_text(text, n) forType:NSPasteboardTypeString];
}
