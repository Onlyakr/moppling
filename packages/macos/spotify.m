// Spotify, through the app on this Mac. No account. `cover.m` gets the picture.
#import <AppKit/AppKit.h>
#include "wake.h"

static NSString *const kSpotify = @"com.spotify.client";
static NSString *g_track = @"", *g_artist = @"", *g_id = @"";
static bool g_playing, g_refused;
// The song, counted. `g_asked` is the one whose cover was asked for, and `g_barred` says that macOS did not let it.
static uint32_t g_song, g_asked;
static bool g_barred;
static NSData *g_cover;

static dispatch_queue_t events(void) {
    static dispatch_queue_t queue;
    if (!queue) queue = dispatch_queue_create("nib.spotify", DISPATCH_QUEUE_SERIAL);
    return queue;
}

static bool running(void) { return [NSRunningApplication runningApplicationsWithBundleIdentifier:kSpotify].count > 0; }

// Spotify tells every app what it plays, so watching needs no permission.
void nib_spotify_watch(void) {
    [NSDistributedNotificationCenter.defaultCenter addObserverForName:@"com.spotify.client.PlaybackStateChanged" object:nil queue:NSOperationQueue.mainQueue usingBlock:^(NSNotification *n) {
        id track = n.userInfo[@"Name"], artist = n.userInfo[@"Artist"], state = n.userInfo[@"Player State"], which = n.userInfo[@"Track ID"];
        track = [track isKindOfClass:NSString.class] ? track : @"";
        artist = [artist isKindOfClass:NSString.class] ? artist : @"";
        which = [which isKindOfClass:NSString.class] ? which : @"";
        // Pausing tells it again.
        if (![which isEqual:g_id] || ![track isEqual:g_track] || ![artist isEqual:g_artist]) { g_song++; g_cover = nil; }
        g_id = which;
        g_track = track;
        g_artist = artist;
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
    // 'spfy' with 'PlPs', 'Next' or 'Prev', from Spotify's own scripting dictionary.
    const AEEventID ids[3] = { 'PlPs', 'Next', 'Prev' };
    AEEventID event = ids[what];
    // The question to the owner blocks its thread, and the island must not wait for it.
    dispatch_async(events(), ^{
        NSAppleEventDescriptor *to = [NSAppleEventDescriptor descriptorWithProcessIdentifier:pid];
        NSAppleEventDescriptor *e = [NSAppleEventDescriptor appleEventWithEventClass:'spfy' eventID:event targetDescriptor:to returnID:kAutoGenerateReturnID transactionID:kAnyTransactionID];
        NSError *error = nil;
        [e sendEventWithOptions:NSAppleEventSendWaitForReply timeout:60 error:&error];
        bool refused = error.code == errAEEventNotPermitted;
        dispatch_async(dispatch_get_main_queue(), ^{
            g_refused = refused;
            // The owner may just have allowed it.
            if (g_barred && !refused) { g_barred = false; g_asked = 0; }
            nib_wake();
        });
    });
}

// What `property` of `of` is called in an event.
static NSAppleEventDescriptor *property(OSType what, NSAppleEventDescriptor *of) {
    NSAppleEventDescriptor *r = [NSAppleEventDescriptor recordDescriptor];
    [r setDescriptor:[NSAppleEventDescriptor descriptorWithTypeCode:cProperty] forKeyword:keyAEDesiredClass];
    [r setDescriptor:of forKeyword:keyAEContainer];
    [r setDescriptor:[NSAppleEventDescriptor descriptorWithEnumCode:formPropertyID] forKeyword:keyAEKeyForm];
    [r setDescriptor:[NSAppleEventDescriptor descriptorWithTypeCode:what] forKeyword:keyAEKeyData];
    return [r coerceToDescriptorType:typeObjectSpecifier];
}

// Looks for the cover of the song, once a song. It asks the owner nothing: until a button got the permission, there is no cover.
void nib_spotify_look(void) {
    if (g_asked == g_song) return;
    pid_t pid = [NSRunningApplication runningApplicationsWithBundleIdentifier:kSpotify].firstObject.processIdentifier;
    if (pid <= 0) return;
    uint32_t song = g_asked = g_song;
    dispatch_async(events(), ^{
        NSAppleEventDescriptor *to = [NSAppleEventDescriptor descriptorWithProcessIdentifier:pid];
        if (AEDeterminePermissionToAutomateTarget(to.aeDesc, typeWildCard, typeWildCard, false) != noErr) {
            dispatch_async(dispatch_get_main_queue(), ^{ g_barred = true; });
            return;
        }
        NSAppleEventDescriptor *e = [NSAppleEventDescriptor appleEventWithEventClass:kAECoreSuite eventID:kAEGetData targetDescriptor:to returnID:kAutoGenerateReturnID transactionID:kAnyTransactionID];
        // 'aUrl' and 'pTrk' are the artwork url and the current track in Spotify's dictionary.
        [e setParamDescriptor:property('aUrl', property('pTrk', NSAppleEventDescriptor.nullDescriptor)) forKeyword:keyDirectObject];
        NSString *address = [[e sendEventWithOptions:NSAppleEventSendWaitForReply | NSAppleEventSendNeverInteract timeout:5 error:nil] paramDescriptorForKeyword:keyDirectObject].stringValue;
        if (!address) return;
        nib_cover_load(address, ^(NSData *rgba) {
            // The next song may have started meanwhile.
            if (song != g_song || !rgba) return;
            g_cover = rgba;
            nib_wake();
        });
    });
}

// The song whose cover is here, or 0.
uint32_t nib_spotify_cover(void) { return g_cover ? g_song : 0; }

// Writes the cover, when `cap` is its size.
void nib_spotify_pixels(uint8_t *out, size_t cap) { if (cap == g_cover.length) memcpy(out, g_cover.bytes, cap); }
