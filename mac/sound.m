// Plays one sound file from memory. A new one replaces what still plays.
#import <AppKit/AppKit.h>

void nib_play(const uint8_t *wav, size_t n) {
    static NSSound *now;
    [now stop];
    now = [[NSSound alloc] initWithData:[NSData dataWithBytes:wav length:n]];
    [now play];
}
