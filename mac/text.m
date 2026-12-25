// Line breaks. CoreText knows where Thai words end.
#import <AppKit/AppKit.h>
#import <CoreText/CoreText.h>
#include "wake.h"

static size_t utf8_length(NSString *s, NSRange r) { return [s substringWithRange:r].length ? [[s substringWithRange:r] lengthOfBytesUsingEncoding:NSUTF8StringEncoding] : 0; }

// Writes the byte offset where each line of `text` ends. Returns how many it wrote, at most `cap`,
// or 0 when `text` is empty or not UTF-8.
uint32_t nib_wrap(const uint8_t *text, size_t n, float width, float size, int32_t bold, uint32_t *ends, size_t cap) {
    NSString *s = nib_text(text, n);
    if (s.length == 0) return 0;
    NSAttributedString *a = [[NSAttributedString alloc] initWithString:s attributes:@{ NSFontAttributeName: [NSFont systemFontOfSize:size weight:bold ? NSFontWeightSemibold : NSFontWeightRegular] }];
    CTTypesetterRef setter = CTTypesetterCreateWithAttributedString((__bridge CFAttributedStringRef)a);
    if (!setter) return 0;
    uint32_t count = 0;
    CFIndex at = 0;
    size_t bytes = 0;
    while (at < (CFIndex)s.length && count < cap) {
        CFIndex step = CTTypesetterSuggestLineBreak(setter, at, width);
        if (step <= 0) step = 1;
        NSRange whole = [s rangeOfComposedCharacterSequencesForRange:NSMakeRange((NSUInteger)at, (NSUInteger)step)];
        step = (CFIndex)NSMaxRange(whole) - at;
        bytes += utf8_length(s, NSMakeRange((NSUInteger)at, (NSUInteger)step));
        ends[count++] = (uint32_t)bytes;
        at += step;
    }
    CFRelease(setter);
    return count;
}
