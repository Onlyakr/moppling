#pragma once
#import <AppKit/AppKit.h>
#include <stdint.h>
void nib_wake(void);
void nib_pointer_moved(void);
void nib_spotify_watch(void);
// Pixels on a side of a cover, for the 36 points it is drawn at.
enum { COVER_SIDE = 72 };
// Calls `done` on the main queue, with nil when there is no picture, or never when `address` is not a cover of Spotify's.
void nib_cover_load(NSString *address, void (^done)(NSData *rgba));
NSWindow *nib_island(void);
void nib_island_type(void);
void nib_island_type_in_blood(void);
NSView *nib_writing(void);
int64_t nib_picture_make(const uint8_t *bytes, size_t n);
void nib_accept_drops(NSView *content);
void nib_add_file(NSString *path);
NSString *nib_text(const uint8_t *bytes, size_t n);
