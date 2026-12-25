// Records Nib's own window, and nothing else on the screen: record PID WIDTH HEIGHT RRGGBB OUT.mov
// The picture is the top middle of the main display, WIDTH by HEIGHT points, on a flat colour. Interrupt it to finish.
// The terminal needs the Screen Recording permission.
import AppKit
import AVFoundation
import ScreenCaptureKit

final class Film: NSObject, SCStreamOutput {
    let writer: AVAssetWriter
    let input: AVAssetWriterInput
    var started = false

    init(to url: URL, width: Int, height: Int) throws {
        writer = try AVAssetWriter(outputURL: url, fileType: .mov)
        input = AVAssetWriterInput(mediaType: .video, outputSettings: [
            AVVideoCodecKey: AVVideoCodecType.proRes422HQ, AVVideoWidthKey: width, AVVideoHeightKey: height,
        ])
        input.expectsMediaDataInRealTime = true
        writer.add(input)
        super.init()
    }

    func stream(_ stream: SCStream, didOutputSampleBuffer sample: CMSampleBuffer, of type: SCStreamOutputType) {
        guard type == .screen, sample.isValid, sample.imageBuffer != nil else { return }
        if !started {
            writer.startWriting()
            writer.startSession(atSourceTime: sample.presentationTimeStamp)
            started = true
        }
        if input.isReadyForMoreMediaData { input.append(sample) }
    }
}

func fail(_ why: String) -> Never {
    FileHandle.standardError.write(Data("record: \(why)\n".utf8))
    exit(1)
}

let args = CommandLine.arguments
guard args.count == 6, let pid = Int32(args[1]), let width = Int(args[2]), let height = Int(args[3]), let rgb = Int(args[4], radix: 16) else {
    fail("PID WIDTH HEIGHT RRGGBB OUT.mov")
}
// Capturing needs a connection to the window server.
_ = NSApplication.shared
if FileManager.default.fileExists(atPath: args[5]) { fail("\(args[5]) is already there") }
let content = try await SCShareableContent.excludingDesktopWindows(false, onScreenWindowsOnly: true)
let windows = content.windows.filter { $0.owningApplication?.processID == pid }
guard !windows.isEmpty, let display = content.displays.first(where: { $0.displayID == CGMainDisplayID() }) else { fail("no window of \(pid)") }

let part = { (shift: Int) in CGFloat((rgb >> shift) & 255) / 255 }
let setup = SCStreamConfiguration()
setup.sourceRect = CGRect(x: (display.width - width) / 2, y: 0, width: width, height: height)
setup.width = width * 2
setup.height = height * 2
setup.minimumFrameInterval = CMTime(value: 1, timescale: 60)
setup.showsCursor = false
setup.colorSpaceName = CGColorSpace.sRGB
// The setup does not keep the colour itself.
let ground = CGColor(srgbRed: part(16), green: part(8), blue: part(0), alpha: 1)
setup.backgroundColor = ground
setup.queueDepth = 8

let film = try Film(to: URL(fileURLWithPath: args[5]), width: setup.width, height: setup.height)
let queue = DispatchQueue(label: "film")
let stream = SCStream(filter: SCContentFilter(display: display, including: windows), configuration: setup, delegate: nil)
try stream.addStreamOutput(film, type: .screen, sampleHandlerQueue: queue)

signal(SIGINT, SIG_IGN)
let stop = DispatchSource.makeSignalSource(signal: SIGINT, queue: .main)
let interrupted = AsyncStream<Void> { go in
    stop.setEventHandler { go.finish() }
    stop.resume()
}
try await stream.startCapture()
print("recording")
fflush(stdout)
for await _ in interrupted {}
try await stream.stopCapture()
queue.sync { film.input.markAsFinished() }
await film.writer.finishWriting()
if film.writer.status != .completed { fail(film.writer.error?.localizedDescription ?? "not written") }
