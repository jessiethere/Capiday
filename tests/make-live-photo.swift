// V10.104 · Synthetic Live Photos for the tests (macOS, AVFoundation +
// ImageIO; no real photos). A Live Photo is two files that share one content
// identifier: the still (here a JPEG; EXIF DateTimeOriginal + time zone,
// Apple maker note 17 = the identifier) and a short QuickTime movie (moving
// colour bars + a soft tone, `com.apple.quicktime.content.identifier`, the
// camera's creation date and the `still-image-time` marker). Added together
// with `xcrun simctl addmedia <device> X.jpg X.mov`, the Simulator's Photos
// shows them as one Live Photo.
//
//   make-live-photo OUT_BASE WIDTH HEIGHT SECONDS "2026-11-24T09:15:00" "+08:00" [HUE]
//
// Writes OUT_BASE.jpg and OUT_BASE.mov and prints both paths.
import AVFoundation
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
guard args.count >= 7, let width = Int(args[2]), let height = Int(args[3]), let seconds = Double(args[4]) else {
    FileHandle.standardError.write("usage: make-live-photo OUT_BASE W H SECONDS LOCAL_TIME ZONE [HUE]\n".data(using: .utf8)!)
    exit(2)
}
let base = args[1]
let local = args[5] // 2026-11-24T09:15:00
let zone = args[6] // +08:00
let hue = args.count > 7 ? (Double(args[7]) ?? 0.1) : 0.1
let identifier = UUID().uuidString
let jpegURL = URL(fileURLWithPath: base + ".jpg")
let movURL = URL(fileURLWithPath: base + ".mov")

// ---------- the still ----------
func colour(_ h: Double, _ s: Double, _ v: Double) -> CGColor {
    let i = Int(h * 6) % 6, f = h * 6 - floor(h * 6)
    let p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s)
    let (r, g, b): (Double, Double, Double) = [(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)][i]
    return CGColor(red: r, green: g, blue: b, alpha: 1)
}
let space = CGColorSpaceCreateDeviceRGB()
let ctx = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0, space: space, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
ctx.setFillColor(colour(hue, 0.45, 0.85))
ctx.fill(CGRect(x: 0, y: 0, width: width, height: height))
ctx.setFillColor(colour((hue + 0.45).truncatingRemainder(dividingBy: 1), 0.5, 0.55))
ctx.fill(CGRect(x: width / 5, y: height / 4, width: width * 3 / 5, height: height / 2))
ctx.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 0.9))
ctx.fillEllipse(in: CGRect(x: width / 2 - width / 10, y: height / 2 - width / 10, width: width / 5, height: width / 5))
let image = ctx.makeImage()!
let exifStamp = local.replacingOccurrences(of: "-", with: ":").replacingOccurrences(of: "T", with: " ")
let properties: [CFString: Any] = [
    kCGImagePropertyExifDictionary: [
        kCGImagePropertyExifDateTimeOriginal: exifStamp,
        kCGImagePropertyExifDateTimeDigitized: exifStamp,
        kCGImagePropertyExifOffsetTimeOriginal: zone,
        kCGImagePropertyExifOffsetTimeDigitized: zone,
    ] as CFDictionary,
    kCGImagePropertyMakerAppleDictionary: ["17": identifier] as CFDictionary,
    kCGImagePropertyTIFFDictionary: [kCGImagePropertyTIFFDateTime: exifStamp, kCGImagePropertyTIFFMake: "Apple", kCGImagePropertyTIFFModel: "iPhone"] as CFDictionary,
]
try? FileManager.default.removeItem(at: jpegURL)
let dest = CGImageDestinationCreateWithURL(jpegURL as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(dest, image, properties as CFDictionary)
guard CGImageDestinationFinalize(dest) else { exit(1) }

// ---------- the motion ----------
try? FileManager.default.removeItem(at: movURL)
let writer = try AVAssetWriter(outputURL: movURL, fileType: .mov)
func meta(_ id: AVMetadataIdentifier, _ value: String) -> AVMutableMetadataItem {
    let item = AVMutableMetadataItem()
    item.identifier = id
    item.value = value as NSString
    item.dataType = kCMMetadataBaseDataType_UTF8 as String
    return item
}
writer.metadata = [
    meta(.quickTimeMetadataContentIdentifier, identifier),
    meta(.quickTimeMetadataCreationDate, local + zone.replacingOccurrences(of: ":", with: "")),
]
let video = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: width, AVVideoHeightKey: height])
video.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: video, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height,
])
writer.add(video)
// The still-image-time marker (Photos needs it to pair the two files).
let stillSpec: [String: Any] = [
    kCMMetadataFormatDescriptionMetadataSpecificationKey_Identifier as String: "mdta/com.apple.quicktime.still-image-time",
    kCMMetadataFormatDescriptionMetadataSpecificationKey_DataType as String: "com.apple.metadata.datatype.int8",
]
var stillDesc: CMFormatDescription?
CMMetadataFormatDescriptionCreateWithMetadataSpecifications(allocator: kCFAllocatorDefault, metadataType: kCMMetadataFormatType_Boxed, metadataSpecifications: [stillSpec] as CFArray, formatDescriptionOut: &stillDesc)
let stillInput = AVAssetWriterInput(mediaType: .metadata, outputSettings: nil, sourceFormatHint: stillDesc)
let stillAdaptor = AVAssetWriterInputMetadataAdaptor(assetWriterInput: stillInput)
writer.add(stillInput)
// A soft tone (so "with sound" can be heard and checked).
let rate = 44100.0
let audio = AVAssetWriterInput(mediaType: .audio, outputSettings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: rate, AVNumberOfChannelsKey: 1, AVEncoderBitRateKey: 64000])
audio.expectsMediaDataInRealTime = false
writer.add(audio)

writer.startWriting()
writer.startSession(atSourceTime: .zero)

let fps: Int32 = 15
let frames = Int(seconds * Double(fps))
let colours: [(UInt8, UInt8, UInt8)] = [(70, 140, 220), (90, 200, 120), (230, 200, 80), (220, 110, 90), (170, 120, 210), (240, 240, 235)]
// Round 7 (2026-12-07): the three inputs are fed in turn, each only when it
// is ready. Before, all video went first and then all sound: AVAssetWriter
// interleaves non-real-time inputs, so it could stop taking video until sound
// came — and the video loop waited for ever (about 1 run in 12 hung, leaving
// `capiday-make-live` processes behind and v210 / v212 timing out).
func appendFrame(_ n: Int) {
    var buffer: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
    guard let pixel = buffer else { return }
    CVPixelBufferLockBaseAddress(pixel, [])
    let ptr = CVPixelBufferGetBaseAddress(pixel)!.assumingMemoryBound(to: UInt8.self)
    let row = CVPixelBufferGetBytesPerRow(pixel)
    for y in 0..<height {
        for x in 0..<width {
            let p = ptr + y * row + x * 4
            let (r, g, b) = colours[((x + n * 6) / max(1, width / 6)) % 6]
            p[0] = b; p[1] = g; p[2] = r; p[3] = 255
        }
    }
    CVPixelBufferUnlockBaseAddress(pixel, [])
    adaptor.append(pixel, withPresentationTime: CMTime(value: CMTimeValue(n), timescale: fps))
}

let marker = AVMutableMetadataItem()
marker.identifier = AVMetadataIdentifier(rawValue: "mdta/com.apple.quicktime.still-image-time")
marker.value = NSNumber(value: Int8(-1))
marker.dataType = "com.apple.metadata.datatype.int8"
let mid = CMTime(seconds: seconds / 2, preferredTimescale: 600)

// Tone: 440 Hz, quiet, in 1024-sample buffers.
var format: CMAudioFormatDescription?
var asbd = AudioStreamBasicDescription(mSampleRate: rate, mFormatID: kAudioFormatLinearPCM, mFormatFlags: kLinearPCMFormatFlagIsSignedInteger | kLinearPCMFormatFlagIsPacked, mBytesPerPacket: 2, mFramesPerPacket: 1, mBytesPerFrame: 2, mChannelsPerFrame: 1, mBitsPerChannel: 16, mReserved: 0)
CMAudioFormatDescriptionCreate(allocator: kCFAllocatorDefault, asbd: &asbd, layoutSize: 0, layout: nil, magicCookieSize: 0, magicCookie: nil, extensions: nil, formatDescriptionOut: &format)
let totalSamples = Int(seconds * rate)
var written = 0
func appendTone() {
    let count = min(1024, totalSamples - written)
    var samples = [Int16](repeating: 0, count: count)
    for i in 0..<count { samples[i] = Int16(3000 * sin(2 * Double.pi * 440 * Double(written + i) / rate)) }
    var block: CMBlockBuffer?
    CMBlockBufferCreateWithMemoryBlock(allocator: kCFAllocatorDefault, memoryBlock: nil, blockLength: count * 2, blockAllocator: kCFAllocatorDefault, customBlockSource: nil, offsetToData: 0, dataLength: count * 2, flags: 0, blockBufferOut: &block)
    _ = samples.withUnsafeBytes { CMBlockBufferReplaceDataBytes(with: $0.baseAddress!, blockBuffer: block!, offsetIntoDestination: 0, dataLength: count * 2) }
    var sample: CMSampleBuffer?
    CMAudioSampleBufferCreateReadyWithPacketDescriptions(allocator: kCFAllocatorDefault, dataBuffer: block!, formatDescription: format!, sampleCount: count, presentationTimeStamp: CMTime(value: CMTimeValue(written), timescale: CMTimeScale(rate)), packetDescriptions: nil, sampleBufferOut: &sample)
    audio.append(sample!)
    written += count
}

var frame = 0
var stillDone = false
let deadline = Date().addingTimeInterval(30)
while frame < frames || !stillDone || written < totalSamples {
    var moved = false
    if frame < frames && video.isReadyForMoreMediaData {
        appendFrame(frame); frame += 1; moved = true
        if frame == frames { video.markAsFinished() }
    }
    if !stillDone && stillInput.isReadyForMoreMediaData {
        stillAdaptor.append(AVTimedMetadataGroup(items: [marker], timeRange: CMTimeRange(start: mid, duration: CMTime(value: 1, timescale: 600))))
        stillInput.markAsFinished(); stillDone = true; moved = true
    }
    if written < totalSamples && audio.isReadyForMoreMediaData {
        appendTone(); moved = true
        if written >= totalSamples { audio.markAsFinished() }
    }
    if writer.status == .failed { break }
    if !moved {
        // Never wait for ever: a stuck writer is an error the test reports.
        if Date() > deadline {
            FileHandle.standardError.write("stuck: writer did not take more data in 30 s\n".data(using: .utf8)!)
            exit(3)
        }
        usleep(1000)
    }
}

let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
if writer.status != .completed {
    FileHandle.standardError.write("failed: \(String(describing: writer.error))\n".data(using: .utf8)!)
    exit(1)
}
print(jpegURL.path)
print(movURL.path)
