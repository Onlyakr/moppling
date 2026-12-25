#pragma once
#import <AppKit/AppKit.h>
#include <stdint.h>
void nib_wake(void);
void nib_pointer_moved(void);
void nib_spotify_watch(void);
NSWindow *nib_island(void);
void nib_island_type(void);
void nib_accept_drops(NSView *content);
void nib_add_file(NSString *path);
NSString *nib_text(const uint8_t *bytes, size_t n);
