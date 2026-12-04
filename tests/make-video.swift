// V2 · Synthetic test videos for the Memory Studio tests (macOS, AVFoundation;
// no real footage). Used by tests/memory-fixtures.py when ffmpeg is missing.
//
//   make-video OUT.mov WIDTH HEIGHT SECONDS DARK_SECONDS ORIGINAL_DATE
//
// Writes an H.264 QuickTime movie: DARK_SECONDS of black frames, then moving
// colour bars. ORIGINAL_DATE ("2026-11-25T10:31:07-0700" or "-") is written as
// com.apple.quicktime.creationdate, the way an iPhone records it; the file's
// own `mvhd` creation time is "now" (like a video exported again by an app).
import AVFoundation
import CoreVideo
import Foundation

let args = CommandLine.arguments
guard args.count >= 7, let width = Int(args[2]), let height = Int(args[3]), let seconds = Double(args[4]), let dark = Double(args[5]) else {
    FileHandle.standardError.write("usage: make-video OUT W H SECONDS DARK ORIGINAL|-\n".data(using: .utf8)!)
    exit(2)
}
let url = URL(fileURLWithPath: args[1])
try? FileManager.default.removeItem(at: url)
let writer = try AVAssetWriter(outputURL: url, fileType: .mov)
if args[6] != "-" {
    let item = AVMutableMetadataItem()
    item.identifier = .quickTimeMetadataCreationDate
    item.value = args[6] as NSString
    item.dataType = kCMMetadataBaseDataType_UTF8 as String
    writer.metadata = [item]
}
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height,
])
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)
let fps: Int32 = 12
let frames = Int(seconds * Double(fps))
for n in 0..<frames {
    while !input.isReadyForMoreMediaData { usleep(1000) }
    var buffer: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
    guard let pixel = buffer else { continue }
    CVPixelBufferLockBaseAddress(pixel, [])
    let base = CVPixelBufferGetBaseAddress(pixel)!.assumingMemoryBound(to: UInt8.self)
    let row = CVPixelBufferGetBytesPerRow(pixel)
    let isDark = Double(n) / Double(fps) < dark
    for y in 0..<height {
        for x in 0..<width {
            let p = base + y * row + x * 4
            if isDark {
                p[0] = 0; p[1] = 0; p[2] = 0; p[3] = 255
            } else {
                let band = ((x + n * 4) / max(1, width / 6)) % 6
                let colours: [(UInt8, UInt8, UInt8)] = [(70, 140, 220), (90, 200, 120), (230, 200, 80), (220, 110, 90), (170, 120, 210), (240, 240, 235)]
                let (r, g, b) = colours[band]
                let shade = UInt8(min(255, 120 + (y * 120) / max(1, height)))
                p[0] = UInt8((Int(b) * Int(shade)) / 255); p[1] = UInt8((Int(g) * Int(shade)) / 255); p[2] = UInt8((Int(r) * Int(shade)) / 255); p[3] = 255
            }
        }
    }
    CVPixelBufferUnlockBaseAddress(pixel, [])
    adaptor.append(pixel, withPresentationTime: CMTime(value: CMTimeValue(n), timescale: fps))
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
if writer.status != .completed {
    FileHandle.standardError.write("failed: \(String(describing: writer.error))\n".data(using: .utf8)!)
    exit(1)
}
print(url.path)
