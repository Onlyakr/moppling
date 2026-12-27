// Spotify, through the app on this Mac. No account and no network.
#import <AppKit/AppKit.h>
#include "wake.h"

static NSString *const kSpotify = @"com.spotify.client";
static NSString *g_track = @"", *g_artist = @"";
static bool g_playing, g_refused;

static bool running(void) { return [NSRunningApplication runningApplicationsWithBundleIdentifier:kSpotify].count > 0; }

// Spotify tells every app what it plays, so watching needs no permission.
void nib_spotify_watch(void) {
    [NSDistributedNotificationCenter.defaultCenter addObserverForName:@"com.spotify.client.PlaybackStateChanged" object:nil queue:NSOperationQueue.mainQueue usingBlock:^(NSNotification *n) {
        id track = n.userInfo[@"Name"], artist = n.userInfo[@"Artist"], state = n.userInfo[@"Player State"];
        g_track = [track isKindOfClass:NSString.class] ? track : @"";
        g_artist = [artist isKindOfClass:NSString.class] ? artist : @"";
        g_playing = [state isEqual:@"Playing"];
        nib_wake();
    }];
}

// 0 not running, 1 paused or unknown, 2 playing. Adds 4 when macOS refused to let Moppling control it.
int32_t nib_spotify_state(void) { return (running() ? (g_playing ? 2 : 1) : 0) | (g_refused ? 4 : 0); }

// Writes `track`, a line break and `artist`. Returns the length, or -1 when it does not fit.
int64_t nib_spotify_track(uint8_t *out, size_t cap) {
    NSData *d = [[NSString stringWithFormat:@"%@\n%@", g_track, g_artist] dataUsingEncoding:NSUTF8StringEncoding];
    if (d.length > cap) return -1;
    memcpy(out, d.bytes, d.length);
    return (int64_t)d.length;
}

// Sends one of three fixed commands: 0 play or pause, 1 next, 2 previous. The first one makes macOS ask the owner.
void nib_spotify_do(int32_t what) {
    // An event to an app that is not running would open it, so this one names the process that runs now.
    pid_t pid = [NSRunningApplication runningApplicationsWithBundleIdentifier:kSpotify].firstObject.processIdentifier;
    if (pid <= 0 || what < 0 || what > 2) return;
    static dispatch_queue_t queue;
    if (!queue) queue = dispatch_queue_create("nib.spotify", DISPATCH_QUEUE_SERIAL);
    // 'spfy' with 'PlPs', 'Next' or 'Prev', from Spotify's own scripting dictionary.
    const AEEventID ids[3] = { 'PlPs', 'Next', 'Prev' };
    AEEventID event = ids[what];
    // The question to the owner blocks its thread, and the island must not wait for it.
    dispatch_async(queue, ^{
        NSAppleEventDescriptor *to = [NSAppleEventDescriptor descriptorWithProcessIdentifier:pid];
        NSAppleEventDescriptor *e = [NSAppleEventDescriptor appleEventWithEventClass:'spfy' eventID:event targetDescriptor:to returnID:kAutoGenerateReturnID transactionID:kAnyTransactionID];
        NSError *error = nil;
        [e sendEventWithOptions:NSAppleEventSendWaitForReply timeout:60 error:&error];
        bool refused = error.code == errAEEventNotPermitted;
        dispatch_async(dispatch_get_main_queue(), ^{ g_refused = refused; nib_wake(); });
    });
}
