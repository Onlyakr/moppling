// Presses a button of another program by its accessibility name: press PID NAME.
// The program that runs it needs the Accessibility permission.
#import <ApplicationServices/ApplicationServices.h>
#import <Foundation/Foundation.h>

static NSString *text(AXUIElementRef e, CFStringRef key) {
    CFTypeRef v = NULL;
    AXUIElementCopyAttributeValue(e, key, &v);
    id o = CFBridgingRelease(v);
    return [o isKindOfClass:NSString.class] ? o : @"";
}

static bool press(AXUIElementRef e, NSString *name) {
    NSString *role = text(e, kAXRoleAttribute);
    if ([role isEqual:@"AXMenuBar"]) return false;
    if ([role isEqual:@"AXButton"] && [text(e, kAXTitleAttribute) isEqual:name]) return AXUIElementPerformAction(e, kAXPressAction) == kAXErrorSuccess;
    CFTypeRef children = NULL;
    AXUIElementCopyAttributeValue(e, kAXChildrenAttribute, &children);
    for (id c in (NSArray *)CFBridgingRelease(children)) if (press((__bridge AXUIElementRef)c, name)) return true;
    return false;
}

int main(int argc, char **argv) {
    @autoreleasepool { return argc == 3 && press(AXUIElementCreateApplication(atoi(argv[1])), @(argv[2])) ? 0 : 1; }
}
