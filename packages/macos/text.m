// Line breaks. CoreText knows where Thai words end.
#import <AppKit/AppKit.h>
#import <CoreText/CoreText.h>
#include "wake.h"

static size_t utf8_length(NSString *s, NSRange r) { return [s substringWithRange:r].length ? [[s substringWithRange:r] lengthOfBytesUsingEncoding:NSUTF8StringEncoding] : 0; }

// The fonts Blood draws a reply with.
static NSFont *font(uint32_t face, CGFloat size) {
    if (face & 2) return [NSFont monospacedSystemFontOfSize:size weight:face & 1 ? NSFontWeightSemibold : NSFontWeightRegular];
    return [NSFont systemFontOfSize:size weight:face & 1 ? NSFontWeightSemibold : NSFontWeightRegular];
}

// `marks` holds pairs: a byte offset, and the face from there to the next. Bit 0 is bold and bit 1 is code.
static NSAttributedString *dressed(NSString *s, const uint8_t *text, size_t n, float size, const uint32_t *marks, size_t count) {
    NSMutableAttributedString *a = [[NSMutableAttributedString alloc] initWithString:s attributes:@{ NSFontAttributeName: font(0, size) }];
    NSUInteger from = 0;
    for (size_t i = 0; i + 1 < count; i += 2) {
        size_t start = MIN(marks[i], n), end = i + 3 < count ? MIN(marks[i + 2], n) : n;
        if (end < start) break;
        NSUInteger length = nib_text(text + start, end - start).length;
        if (from + length > s.length) break;
        [a addAttribute:NSFontAttributeName value:font(marks[i + 1], size) range:NSMakeRange(from, length)];
        from += length;
    }
    return a;
}

// Writes the byte offset where each line of `text` ends. Returns how many it wrote, at most `cap`,
// or 0 when `text` is empty or not UTF-8.
uint32_t nib_wrap(const uint8_t *text, size_t n, float width, float size, const uint32_t *marks, size_t count, uint32_t *ends, size_t cap) {
    NSString *s = nib_text(text, n);
    if (s.length == 0) return 0;
    NSAttributedString *a = dressed(s, text, n, size, marks, count);
    CTTypesetterRef setter = CTTypesetterCreateWithAttributedString((__bridge CFAttributedStringRef)a);
    if (!setter) return 0;
    uint32_t rows = 0;
    CFIndex at = 0;
    size_t bytes = 0;
    while (at < (CFIndex)s.length && rows < cap) {
        CFIndex step = CTTypesetterSuggestLineBreak(setter, at, width);
        if (step <= 0) step = 1;
        NSRange whole = [s rangeOfComposedCharacterSequencesForRange:NSMakeRange((NSUInteger)at, (NSUInteger)step)];
        step = (CFIndex)NSMaxRange(whole) - at;
        bytes += utf8_length(s, NSMakeRange((NSUInteger)at, (NSUInteger)step));
        ends[rows++] = (uint32_t)bytes;
        at += step;
    }
    CFRelease(setter);
    return rows;
}

// How wide `text` is on one line.
float nib_width(const uint8_t *text, size_t n, float size) {
    return (float)ceil([nib_text(text, n) sizeWithAttributes:@{ NSFontAttributeName: font(0, size) }].width);
}
