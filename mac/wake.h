#pragma once
#import <Foundation/Foundation.h>
#include <stdint.h>
void nib_wake(void);
void nib_pointer_moved(void);
NSString *nib_text(const uint8_t *bytes, size_t n);
