// CAP-302 · Round 11 (2026-12-08): a synthetic, playable H.264 MP4 of random
// noise for the large-video backup / restore tests (Tests/cap302-browser.cjs).
// Made at test time outside the repo; no real footage, nothing large committed.
// swiftc -O tools/mac/make-synthetic-video.swift -o <bin>; <bin> <out.mp4> <exactBytes> [seconds]
import AVFoundation
import CoreVideo
import Foundation

let args = CommandLine.arguments
let out = URL(fileURLWithPath: args[1])
let target = Int64(args[2])!
let seconds = args.count > 3 ? Double(args[3])! : max(1, (Double(target) * 0.85 / (165_000.0 * 30)).rounded(.down))
// Small files (a few MiB) cannot hold 720p noise: a smaller picture below 16 MiB.
let small = target < 16 * 1_048_576
let w = small ? 256 : 1280, h = small ? 144 : 720, fps: Int32 = 30
// bitrate so the encoded stream lands a little under the target
let bitrate = max(500_000.0, Double(target) * 8 * 0.80 / seconds)
try? FileManager.default.removeItem(at: out)
let tmp = out.deletingPathExtension().appendingPathExtension("raw.mp4")
try? FileManager.default.removeItem(at: tmp)
let writer = try AVAssetWriter(outputURL: tmp, fileType: .mp4)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: w, AVVideoHeightKey: h,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: bitrate, AVVideoMaxKeyFrameIntervalKey: 30, AVVideoAllowFrameReorderingKey: false],
])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: w, kCVPixelBufferHeightKey as String: h])
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)
var rng = SystemRandomNumberGenerator()
let frames = Int(seconds * Double(fps))
for i in 0..<frames {
  while !input.isReadyForMoreMediaData { usleep(1000) }
  var pb: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
  let buf = pb!
  CVPixelBufferLockBaseAddress(buf, [])
  let base = CVPixelBufferGetBaseAddress(buf)!.assumingMemoryBound(to: UInt64.self)
  let n = CVPixelBufferGetDataSize(buf) / 8
  for k in 0..<n { base[k] = rng.next() | 0xFF000000FF000000 }
  CVPixelBufferUnlockBaseAddress(buf, [])
  adaptor.append(buf, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: fps))
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
guard writer.status == .completed else { print("writer failed", writer.error as Any); exit(1) }
let size = (try FileManager.default.attributesOfItem(atPath: tmp.path)[.size] as! NSNumber).int64Value
guard size + 8 <= target else { print("too big: \(size) > \(target); use more seconds"); exit(2) }
let pad = target - size
var box = Data()
var be = UInt32(pad).bigEndian
box.append(Data(bytes: &be, count: 4))
box.append("free".data(using: .ascii)!)
box.append(Data(count: Int(pad - 8)))
let fh = try FileHandle(forWritingTo: tmp)
fh.seekToEndOfFile(); fh.write(box); try fh.close()
try FileManager.default.moveItem(at: tmp, to: out)
let final = (try FileManager.default.attributesOfItem(atPath: out.path)[.size] as! NSNumber).int64Value
print("\(out.lastPathComponent) \(final) bytes, stream \(size), \(seconds)s")
