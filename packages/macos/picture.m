// Pictures, made small enough to send.
#import <AppKit/AppKit.h>
#import <ImageIO/ImageIO.h>
#include "wake.h"

// Claude makes anything larger smaller itself, so more pixels only cost time.
static const int SIDE = 1568;
// A small file can claim a huge picture. This is more than any camera makes.
static const int64_t PIXELS_MAX = 250000000;

static NSData *g_picture;

// Reads any picture macOS knows and keeps it as a JPEG. Returns its length, or -1 when `bytes` are no picture.
// Only the pixels are kept, so where and with what a photo was taken stays here.
int64_t nib_picture_make(const uint8_t *bytes, size_t n) {
    g_picture = nil;
    @autoreleasepool {
        CGImageSourceRef source = CGImageSourceCreateWithData((__bridge CFDataRef)[NSData dataWithBytesNoCopy:(void *)bytes length:n freeWhenDone:NO], NULL);
        if (!source) return -1;
        NSDictionary *about = CFBridgingRelease(CGImageSourceCopyPropertiesAtIndex(source, 0, NULL));
        int64_t w = [about[(id)kCGImagePropertyPixelWidth] longLongValue], h = [about[(id)kCGImagePropertyPixelHeight] longLongValue];
        CGImageRef small = NULL;
        if (w > 0 && h > 0 && w <= PIXELS_MAX / h) small = CGImageSourceCreateThumbnailAtIndex(source, 0, (__bridge CFDictionaryRef)@{
            (id)kCGImageSourceCreateThumbnailFromImageAlways: @YES,
            (id)kCGImageSourceCreateThumbnailWithTransform: @YES,
            (id)kCGImageSourceThumbnailMaxPixelSize: @(SIDE),
        });
        CFRelease(source);
        if (!small) return -1;
        size_t sw = CGImageGetWidth(small), sh = CGImageGetHeight(small);
        CGColorSpaceRef space = CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
        CGContextRef page = CGBitmapContextCreate(NULL, sw, sh, 8, 0, space, (uint32_t)kCGImageAlphaNoneSkipLast);
        CGColorSpaceRelease(space);
        if (page) {
            // JPEG has no transparency, and black would hide dark drawings.
            CGContextSetRGBFillColor(page, 1, 1, 1, 1);
            CGContextFillRect(page, CGRectMake(0, 0, sw, sh));
            CGContextDrawImage(page, CGRectMake(0, 0, sw, sh), small);
            CGImageRef flat = CGBitmapContextCreateImage(page);
            CGContextRelease(page);
            if (flat) g_picture = [[[NSBitmapImageRep alloc] initWithCGImage:flat] representationUsingType:NSBitmapImageFileTypeJPEG properties:@{ NSImageCompressionFactor: @0.85 }];
            CGImageRelease(flat);
        }
        CGImageRelease(small);
    }
    return g_picture.length ? (int64_t)g_picture.length : -1;
}

// Writes the picture once. `cap` is the length `nib_picture_make` returned.
void nib_picture_take(uint8_t *out, size_t cap) {
    [g_picture getBytes:out length:cap];
    g_picture = nil;
}
