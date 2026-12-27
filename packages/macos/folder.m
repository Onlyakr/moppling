// Folders and files: choosing them, where one really is, and making a private one.
#import <AppKit/AppKit.h>
#include <errno.h>
#include <fcntl.h>
#include <sys/stat.h>
#include <unistd.h>
#include "wake.h"

static NSString *g_picked;

void nib_pick(void) {
    NSOpenPanel *panel = [NSOpenPanel openPanel];
    panel.canChooseDirectories = YES;
    panel.canChooseFiles = YES;
    panel.allowsMultipleSelection = YES;
    panel.canCreateDirectories = YES;
    panel.message = @"Choose files or pictures to send along, or a folder for Claude to work in.";
    panel.prompt = @"Choose";
    panel.level = NSStatusWindowLevel + 1;
    [NSApp activateIgnoringOtherApps:YES];
    [panel beginWithCompletionHandler:^(NSModalResponse r) {
        g_picked = @"";
        for (NSURL *u in r == NSModalResponseOK ? panel.URLs : @[]) {
            NSNumber *folder = nil, *package = nil;
            [u getResourceValue:&folder forKey:NSURLIsDirectoryKey error:nil];
            [u getResourceValue:&package forKey:NSURLIsPackageKey error:nil];
            // Moppling works in one folder. A second one goes the way of the files, and is refused there by name.
            if (folder.boolValue && !package.boolValue && g_picked.length == 0) g_picked = u.path;
            else nib_add_file(u.path);
        }
        nib_wake();
    }];
}

static int64_t copy_out(const char *s, uint8_t *out, size_t cap) {
    size_t n = strlen(s);
    if (n > cap) return -1;
    memcpy(out, s, n);
    return (int64_t)n;
}

// Writes the choice once. Returns its length, 0 for a cancelled panel, or -1 when there is no answer.
int64_t nib_picked_folder(uint8_t *out, size_t cap) {
    if (!g_picked) return -1;
    int64_t n = copy_out(g_picked.length ? g_picked.fileSystemRepresentation : "", out, cap);
    g_picked = nil;
    return n < 0 ? 0 : n;
}

// Opens `path` and asks the kernel where that is. The answer is true for that moment only.
int64_t nib_real_path(const uint8_t *path, size_t n, uint8_t *out, size_t cap) {
    NSString *p = nib_text(path, n);
    if (!p.isAbsolutePath) return -1;
    int fd = open(p.fileSystemRepresentation, O_EVTONLY | O_CLOEXEC | O_NONBLOCK);
    if (fd < 0) return -1;
    char real[MAXPATHLEN];
    int got = fcntl(fd, F_GETPATH, real);
    close(fd);
    return got == -1 ? -1 : copy_out(real, out, cap);
}

int32_t nib_is_link(const uint8_t *path, size_t n) {
    struct stat st;
    NSString *p = nib_text(path, n);
    // A slash at the end would make lstat follow the link.
    while (p.length > 1 && [p hasSuffix:@"/"]) p = [p substringToIndex:p.length - 1];
    return p.length && lstat(p.fileSystemRepresentation, &st) == 0 && S_ISLNK(st.st_mode) ? 1 : 0;
}

// Creates `path` for the owner alone, or tightens it. Refuses a link and another user's folder.
int32_t nib_private_dir(const uint8_t *path, size_t n) {
    NSString *p = nib_text(path, n);
    if (!p.isAbsolutePath) return 0;
    [NSFileManager.defaultManager createDirectoryAtPath:p.stringByDeletingLastPathComponent withIntermediateDirectories:YES attributes:nil error:nil];
    const char *c = p.fileSystemRepresentation;
    if (mkdir(c, 0700) != 0 && errno != EEXIST) return 0;
    struct stat st;
    if (lstat(c, &st) != 0 || !S_ISDIR(st.st_mode) || st.st_uid != getuid()) return 0;
    return chmod(c, 0700) == 0 ? 1 : 0;
}
