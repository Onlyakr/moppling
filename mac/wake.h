#pragma once
#import <AppKit/AppKit.h>
#include <stdint.h>
void nib_wake(void);
void nib_pointer_moved(void);
void nib_spotify_watch(void);
void nib_accept_drops(NSView *content);
NSString *nib_text(const uint8_t *bytes, size_t n);
