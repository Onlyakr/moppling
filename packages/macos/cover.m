// The cover of a song. The only thing that Moppling itself gets from the network.
#import <AppKit/AppKit.h>
#import <ImageIO/ImageIO.h>
#include "wake.h"

// Spotify's covers are JPEGs of some 100 KB and 640 by 640.
static const NSUInteger BYTES_MAX = 2 << 20;
static const int64_t SIDE_MAX = 4096;

// `COVER_SIDE` squared, RGBA, or nil when `jpeg` is something else.
static NSData *pixels(NSData *jpeg) {
    CGImageSourceRef source = CGImageSourceCreateWithData((__bridge CFDataRef)jpeg, NULL);
    // Only JPEG, so an answer cannot choose a decoder that is attacked more easily.
    if (!source || ![(__bridge NSString *)CGImageSourceGetType(source) isEqual:@"public.jpeg"]) { if (source) CFRelease(source); return nil; }
    NSDictionary *about = CFBridgingRelease(CGImageSourceCopyPropertiesAtIndex(source, 0, NULL));
    int64_t w = [about[(id)kCGImagePropertyPixelWidth] longLongValue], h = [about[(id)kCGImagePropertyPixelHeight] longLongValue];
    CGImageRef small = NULL;
    if (w > 0 && h > 0 && w <= SIDE_MAX && h <= SIDE_MAX) small = CGImageSourceCreateThumbnailAtIndex(source, 0, (__bridge CFDictionaryRef)@{
        (id)kCGImageSourceCreateThumbnailFromImageAlways: @YES,
        (id)kCGImageSourceThumbnailMaxPixelSize: @(COVER_SIDE * 2),
    });
    CFRelease(source);
    if (!small) return nil;
    NSMutableData *out = [NSMutableData dataWithLength:COVER_SIDE * COVER_SIDE * 4];
    CGColorSpaceRef space = CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
    CGContextRef page = CGBitmapContextCreate(out.mutableBytes, COVER_SIDE, COVER_SIDE, 8, COVER_SIDE * 4, space, (uint32_t)kCGImageAlphaPremultipliedLast);
    CGColorSpaceRelease(space);
    if (page) {
        // Fills the square, and cuts what is too long.
        CGFloat sw = CGImageGetWidth(small), sh = CGImageGetHeight(small), by = COVER_SIDE / MIN(sw, sh);
        CGContextSetInterpolationQuality(page, kCGInterpolationHigh);
        CGContextDrawImage(page, CGRectMake((COVER_SIDE - sw * by) / 2, (COVER_SIDE - sh * by) / 2, sw * by, sh * by), small);
        CGContextRelease(page);
    }
    CGImageRelease(small);
    return page ? out : nil;
}

@interface NibCover : NSObject <NSURLSessionDataDelegate>
@end

@implementation NibCover {
    NSMutableData *_got;
    void (^_done)(NSData *);
}

- (instancetype)initWithDone:(void (^)(NSData *))done {
    if ((self = [super init])) { _got = [NSMutableData new]; _done = done; }
    return self;
}

// A redirect could lead to any host.
- (void)URLSession:(NSURLSession *)s task:(NSURLSessionTask *)t willPerformHTTPRedirection:(NSHTTPURLResponse *)r newRequest:(NSURLRequest *)q completionHandler:(void (^)(NSURLRequest *))go { go(nil); }

- (void)URLSession:(NSURLSession *)s dataTask:(NSURLSessionDataTask *)t didReceiveResponse:(NSURLResponse *)r completionHandler:(void (^)(NSURLSessionResponseDisposition))go {
    go(((NSHTTPURLResponse *)r).statusCode == 200 ? NSURLSessionResponseAllow : NSURLSessionResponseCancel);
}

- (void)URLSession:(NSURLSession *)s dataTask:(NSURLSessionDataTask *)t didReceiveData:(NSData *)d {
    if (_got.length + d.length > BYTES_MAX) [t cancel]; else [_got appendData:d];
}

- (void)URLSession:(NSURLSession *)s task:(NSURLSessionTask *)t didCompleteWithError:(NSError *)error {
    NSData *made = error ? nil : pixels(_got);
    void (^done)(NSData *) = _done;
    dispatch_async(dispatch_get_main_queue(), ^{ done(made); });
}
@end

void nib_cover_load(NSString *address, void (^done)(NSData *)) {
    NSURLComponents *at = [NSURLComponents componentsWithString:address];
    // The address comes from another app, so only Spotify's own host for covers is let through.
    if (![at.host isEqual:@"i.scdn.co"] || at.port || at.user || at.password) return;
    // Spotify knows its covers by http too.
    at.scheme = @"https";
    NSURLSessionConfiguration *c = NSURLSessionConfiguration.ephemeralSessionConfiguration;
    c.HTTPCookieStorage = nil;
    c.URLCredentialStorage = nil;
    c.URLCache = nil;
    c.timeoutIntervalForResource = 20;
    // The usual ones tell the version of macOS and the languages of the owner.
    c.HTTPAdditionalHeaders = @{ @"User-Agent": @"Moppling", @"Accept-Language": @"en" };
    NSURLSession *session = [NSURLSession sessionWithConfiguration:c delegate:[[NibCover alloc] initWithDone:done] delegateQueue:nil];
    [[session dataTaskWithURL:at.URL] resume];
    [session finishTasksAndInvalidate];
}
