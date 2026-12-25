// Speech to text on this Mac only, and only while a key is held.
#import <AVFoundation/AVFoundation.h>
#import <Speech/Speech.h>
#include "wake.h"

// What `nib_voice_state` reports. The numbers are shared with mac.blood.
enum { QUIET = 0, LISTENING = 1, NO_BUNDLE = 2, REFUSED = 3, NO_MODEL = 4, FAILED = 5 };

static AVAudioEngine *g_engine;
static SFSpeechAudioBufferRecognitionRequest *g_request;
static SFSpeechRecognitionTask *g_task;
static NSString *g_heard = @"";
static int32_t g_state = QUIET;
// Counts presses. What arrives for an earlier press is dropped.
static uint64_t g_press;
static bool g_held;

static void become(int32_t state) { g_state = state; nib_wake(); }

static void close_microphone(void) {
    if (!g_engine) return;
    [g_engine.inputNode removeTapOnBus:0];
    [g_engine stop];
    g_engine = nil;
    [g_request endAudio];
}

static void open_microphone(NSString *language, uint64_t press) {
    // The key may have been let go while macOS asked for permission.
    if (!g_held || press != g_press) { become(QUIET); return; }
    SFSpeechRecognizer *r = [[SFSpeechRecognizer alloc] initWithLocale:[NSLocale localeWithLocaleIdentifier:language]];
    if (!r || !r.supportsOnDeviceRecognition) { become(NO_MODEL); return; }
    g_request = [SFSpeechAudioBufferRecognitionRequest new];
    g_request.requiresOnDeviceRecognition = YES;
    g_request.shouldReportPartialResults = YES;
    g_engine = [AVAudioEngine new];
    AVAudioFormat *format = [g_engine.inputNode outputFormatForBus:0];
    if (format.sampleRate <= 0 || format.channelCount == 0) { g_engine = nil; become(FAILED); return; }
    SFSpeechAudioBufferRecognitionRequest *request = g_request;
    [g_engine.inputNode installTapOnBus:0 bufferSize:1024 format:format block:^(AVAudioPCMBuffer *b, AVAudioTime *t) { (void)t; [request appendAudioPCMBuffer:b]; }];
    g_task = [r recognitionTaskWithRequest:g_request resultHandler:^(SFSpeechRecognitionResult *result, NSError *error) {
        dispatch_async(dispatch_get_main_queue(), ^{
            if (press != g_press) return;
            if (result) { g_heard = result.bestTranscription.formattedString; nib_wake(); }
            // Silence also ends in an error, and then there is simply no text.
            if (error && g_held) { close_microphone(); become(FAILED); }
        });
    }];
    NSError *error = nil;
    if (![g_engine startAndReturnError:&error]) { close_microphone(); become(FAILED); return; }
    become(LISTENING);
}

void nib_voice_start(const uint8_t *language, size_t n) {
    NSString *lang = nib_text(language, n);
    [g_task cancel];
    close_microphone();
    g_heard = @"";
    g_held = true;
    uint64_t press = ++g_press;
    // Without these texts macOS ends the program instead of asking.
    NSBundle *b = NSBundle.mainBundle;
    if (![b objectForInfoDictionaryKey:@"NSMicrophoneUsageDescription"] || ![b objectForInfoDictionaryKey:@"NSSpeechRecognitionUsageDescription"]) { become(NO_BUNDLE); return; }
    [SFSpeechRecognizer requestAuthorization:^(SFSpeechRecognizerAuthorizationStatus s) {
        [AVCaptureDevice requestAccessForMediaType:AVMediaTypeAudio completionHandler:^(BOOL ok) {
            dispatch_async(dispatch_get_main_queue(), ^{
                if (press != g_press) return;
                if (ok && s == SFSpeechRecognizerAuthorizationStatusAuthorized) open_microphone(lang, press);
                else become(REFUSED);
            });
        }];
    }];
}

// The microphone closes at once. The words already spoken may still arrive.
void nib_voice_stop(void) {
    g_held = false;
    close_microphone();
    if (g_state == LISTENING) become(QUIET);
}

int32_t nib_voice_state(void) { return g_state; }

int64_t nib_voice_text(uint8_t *out, size_t cap) {
    NSData *d = [g_heard dataUsingEncoding:NSUTF8StringEncoding];
    if (d.length > cap) return -1;
    memcpy(out, d.bytes, d.length);
    return (int64_t)d.length;
}
