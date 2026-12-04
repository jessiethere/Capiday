import AVFoundation
import ImageIO
import Photos
import PhotosUI
import UIKit
import UniformTypeIdentifiers
import WebKit

/// V10.81 · 从相册选择: opens the iPhone's photo library straight away (the
/// system PHPickerViewController) instead of WebKit's file menu ("Photo
/// Library / Take Photo / Choose Files"). The picker runs outside the app,
/// needs no photo-library permission and gives the app only the photos the
/// person picked, in the order they were picked.
///
/// The page sends `{type: "pick", id, limit}` (limit 0 = as many as wanted;
/// V10.106: `live: "still"` = import Live Photos as still photos only).
/// Each picked photo is written to a temporary folder in its most compatible
/// form (a HEIC photo comes as JPEG, the same as WebKit's own file input gives)
/// and the page is told `window.capidayPhotosPicked({id, ok, files: [{url,
/// name, type}]})`; it reads every file through
/// `littledays://app/__picked/<name>` and hands them to its own file input,
/// so the import, the photo editor and the saving are exactly the same as
/// before. Cancel = `files: []` (nothing changes). `{type: "done", id}` removes
/// the temporary files (they are also cleared before every new pick).
/// Nothing is uploaded anywhere.
///
/// V10.97 · Memory Studio sends `media: "all"`: photos and videos together,
/// any number. While the picked items are copied out (iCloud ones are
/// downloaded first) the page is told `window.capidayPhotosProgress({id, done,
/// total})`; an item that cannot be read is left out and counted (`missing`)
/// instead of failing the whole pick.
///
/// V2 · Dates (TestFlight: a ski video filmed on 25 Nov landed on 3 Dec, the
/// import day). Memory Studio now asks for the ORIGINAL files (`.current`):
/// the `.compatible` copy of a video is a new file whose creation time is the
/// moment it was made. For every video the original capture date is read
/// here with AVFoundation (`com.apple.quicktime.creationdate`, with the
/// place's own time zone) and sent as `captured`. When the app already has
/// photo-library access (never asked for here), the asset's creation date is
/// sent as `library` — a third-party export can rewrite it, so the page only
/// uses it as a 待确认 date. A HEIC / RAW original is turned into a JPEG
/// here, keeping its EXIF (so its capture time can still be read).
///
/// V10.104 · Live Photo. A Live Photo is no longer only its still: the picker
/// gives the app the PHLivePhoto, and its two parts — the still (the key
/// photo, with its EXIF) and the paired motion (a short .mov with its sound) —
/// are written out with PHAssetResourceManager (iCloud originals are
/// downloaded; still no photo-library permission). The still is the file as
/// before; the motion is sent with it as `live: {url, name, type, captured}`
/// (`kind: "live"`). When the motion cannot be read the still is still
/// imported and the page is told (`liveLost`).
/// Progress: `capidayPhotosProgress({id, done, total, part})` — `part` is how
/// far the current item is (0–1; iCloud downloads). `{type: "cancel", id}`
/// stops copying (the current download is cancelled; the page is told
/// `error: "cancelled"`). Items that could not be read are remembered with
/// the pick: `{type: "retry", id}` tries only those again and answers with the
/// same `id` (`retry: true`). Every file carries `index`, its place in the pick.

@MainActor
public final class LittleDaysPhotoPicker: NSObject, WKScriptMessageHandler, PHPickerViewControllerDelegate {
    public static let shared = LittleDaysPhotoPicker()
    static let name = "littleDaysPhotos"
    static let route = "/__picked/"

    weak var webView: WKWebView?
    private var pending: String?
    private var pendingAll = false
    /// V10.106: `live: "still"` in the pick message — the person chose still
    /// photos, so a Live Photo's motion is not copied (or downloaded) at all.
    private var pendingMotion = true
    /// The pick being copied (so it can be cancelled).
    private var running: CopyControl?
    /// The last pick's items that could not be read (for 重试).
    private var lastPick: (id: String, providers: [NSItemProvider], assets: [String?], failed: [Int])?

    nonisolated static var folder: URL {
        FileManager.default.temporaryDirectory.appendingPathComponent("capiday-picked", isDirectory: true)
    }

    /// Cancel flag and the download in flight, shared with the copying task.
    final class CopyControl: @unchecked Sendable {
        private let lock = NSLock()
        private var _cancelled = false
        private var current: Progress?
        private var request: PHAssetResourceDataRequestID?
        var cancelled: Bool { lock.lock(); defer { lock.unlock() }; return _cancelled }
        func cancel() {
            lock.lock()
            _cancelled = true
            let progress = current, request = request
            lock.unlock()
            progress?.cancel()
            if let request { PHAssetResourceManager.default().cancelDataRequest(request) }
        }
        func track(_ progress: Progress?) { lock.lock(); current = progress; lock.unlock() }
        func track(request: PHAssetResourceDataRequestID?) { lock.lock(); self.request = request; lock.unlock() }
    }

    public func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == Self.name, let body = message.body as? [String: Any],
              let type = body["type"] as? String, let id = body["id"] as? String else { return }
        if type == "pick" { present(id: id, limit: body["limit"] as? Int ?? 0, all: (body["media"] as? String) == "all", motion: (body["live"] as? String) != "still") }
        if type == "cancel", pending == id { running?.cancel() }
        if type == "retry" { retry(id: id) }
        if type == "done", pending == nil {
            lastPick = nil
            Self.clear()
        }
    }

    private func present(id: String, limit: Int, all: Bool = false, motion: Bool = true) {
        guard pending == nil, let top = Self.topController(webView) else {
            return reply(id: id, ok: false, error: "busy", files: [])
        }
        Self.clear()
        lastPick = nil
        pending = id
        pendingAll = all
        pendingMotion = motion
        // No photoLibrary in the configuration: no permission question, and
        // only the picked photos ever reach the app.
        // Memory Studio: the shared library (so each result names its asset —
        // still no permission question) and the original files.
        var configuration = all ? PHPickerConfiguration(photoLibrary: .shared()) : PHPickerConfiguration()
        // `.images` includes Live Photos (V10.104: they keep their motion).
        configuration.filter = all ? .any(of: [.images, .livePhotos, .videos]) : .any(of: [.images, .livePhotos])
        configuration.selectionLimit = max(0, limit)
        // V10.106: `.compatible` hands over a converted still only, so a Live
        // Photo arrived without its motion outside Memory Studio. When motion is
        // wanted, ask for the originals (copyOne turns a HEIC still into JPEG).
        configuration.preferredAssetRepresentationMode = all || motion ? .current : .compatible
        configuration.selection = .ordered
        let picker = PHPickerViewController(configuration: configuration)
        picker.delegate = self
        top.present(picker, animated: true)
    }

    public func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
        picker.dismiss(animated: true)
        guard let id = pending else { return }
        guard !results.isEmpty else {
            pending = nil
            return reply(id: id, ok: true, error: "", files: [])
        }
        let providers = results.map(\.itemProvider)
        let assets = results.map(\.assetIdentifier)
        run(id: id, providers: providers, assets: assets, indices: Array(providers.indices), all: pendingAll, retry: false, motion: pendingMotion)
    }

    /// Copies the given items out (in order) and answers the page.
    private func run(id: String, providers: [NSItemProvider], assets: [String?], indices: [Int], all: Bool, retry: Bool, motion: Bool = true) {
        let control = CopyControl()
        running = control
        pending = id
        let total = indices.count
        Task.detached(priority: .userInitiated) {
            let files = await Self.copy(providers, assets: assets, indices: indices, control: control, motion: motion) { done, part in
                Task { @MainActor in self.progress(id: id, done: done, total: total, part: part) }
            }
            await MainActor.run {
                self.pending = nil
                self.running = nil
                if control.cancelled {
                    self.lastPick = nil
                    Self.clear()
                    return self.reply(id: id, ok: false, error: "cancelled", files: [])
                }
                let kept = files.compactMap { $0 }
                let failed = zip(indices, files).filter { $0.1 == nil }.map(\.0)
                if all || retry {
                    // Memory Studio: keep what could be read, count the rest (重试 can try them again).
                    self.lastPick = failed.isEmpty ? nil : (id, providers, assets, failed)
                    if kept.isEmpty && !retry {
                        Self.clear()
                        self.reply(id: id, ok: false, error: "read", files: [], missing: failed.count)
                    } else {
                        self.reply(id: id, ok: true, error: "", files: kept, missing: failed.count, retry: retry)
                    }
                } else if !failed.isEmpty || kept.isEmpty {
                    Self.clear()
                    self.reply(id: id, ok: false, error: "read", files: [])
                } else {
                    self.reply(id: id, ok: true, error: "", files: kept)
                }
            }
        }
    }

    private func retry(id: String) {
        guard pending == nil, let last = lastPick, last.id == id, !last.failed.isEmpty else {
            return reply(id: id, ok: true, error: "", files: [], missing: 0, retry: true)
        }
        run(id: id, providers: last.providers, assets: last.assets, indices: last.failed, all: true, retry: true, motion: pendingMotion)
    }

    /// Copies every picked item into the temporary folder, keeping the order.
    nonisolated private static func copy(_ providers: [NSItemProvider], assets: [String?], indices: [Int], control: CopyControl, motion: Bool = true, onProgress: @escaping @Sendable (Int, Double) -> Void) async -> [[String: Any]?] {
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        var out: [[String: Any]?] = []
        for (step, index) in indices.enumerated() {
            if control.cancelled { break }
            let provider = providers[index]
            onProgress(step, 0)
            var file = await copyOne(provider, index: index, control: control, motion: motion) { part in onProgress(step, part) }
            if file != nil, index < assets.count, let asset = assets[index], let date = libraryDate(asset) {
                file?["library"] = ISO8601DateFormatter().string(from: date)
            }
            file?["index"] = index
            out.append(file)
            onProgress(step + 1, 0)
        }
        while out.count < indices.count { out.append(nil) }
        return out
    }

    /// The photo library's date for a picked item — only when the app already
    /// has access (nothing is asked here).
    nonisolated private static func libraryDate(_ identifier: String) -> Date? {
        let status = PHPhotoLibrary.authorizationStatus(for: .readWrite)
        guard status == .authorized || status == .limited else { return nil }
        return PHAsset.fetchAssets(withLocalIdentifiers: [identifier], options: nil).firstObject?.creationDate
    }

    /// A video's own capture date as the camera wrote it ("2026-11-25T10:31:07-0700").
    nonisolated private static func movieCaptureDate(_ url: URL) async -> String? {
        let asset = AVURLAsset(url: url)
        guard let items = try? await asset.load(.metadata) else { return nil }
        for item in items where item.identifier == .quickTimeMetadataCreationDate || item.commonKey == .commonKeyCreationDate {
            if let text = try? await item.load(.stringValue), !text.isEmpty { return text }
        }
        return nil
    }

    /// A HEIC / RAW / other original as a JPEG the page can read, with its
    /// metadata (EXIF capture time) carried over. nil = keep the file as it is.
    nonisolated private static func jpegCopy(of url: URL) -> URL? {
        guard let source = CGImageSourceCreateWithURL(url as CFURL, nil), CGImageSourceGetCount(source) > 0 else { return nil }
        let target = url.deletingPathExtension().appendingPathExtension("jpg")
        guard let destination = CGImageDestinationCreateWithURL(target as CFURL, UTType.jpeg.identifier as CFString, 1, nil) else { return nil }
        let options: [CFString: Any] = [kCGImageDestinationLossyCompressionQuality: 0.92]
        CGImageDestinationAddImageFromSource(destination, source, 0, options as CFDictionary)
        guard CGImageDestinationFinalize(destination) else { return nil }
        return target
    }

    nonisolated private static func pickedURL(_ stored: String) -> String {
        "\(LittleDaysWebResources.scheme)://\(LittleDaysWebResources.host)\(route)\(stored)"
    }

    nonisolated private static func copyOne(_ provider: NSItemProvider, index: Int, control: CopyControl, motion: Bool = true, part: @escaping @Sendable (Double) -> Void) async -> [String: Any]? {
        var liveLost = false
        var raw: [String: Any]?
        // V10.104: a Live Photo keeps its motion (V10.106: unless still photos were chosen).
        if motion, provider.canLoadObject(ofClass: PHLivePhoto.self) {
            raw = await copyLive(provider, index: index, control: control, part: part)
            liveLost = raw == nil
            if control.cancelled { return nil }
        }
        if raw == nil { raw = await copyRaw(provider, index: index, control: control, part: part) }
        guard var file = raw, let stored = file["stored"] as? String else { return nil }
        file["stored"] = nil
        let url = folder.appendingPathComponent(stored)
        if (file["movie"] as? Bool) == true {
            if let captured = await movieCaptureDate(url) { file["captured"] = captured }
        } else if !["jpg", "jpeg", "png", "gif", "webp"].contains(url.pathExtension.lowercased()), let jpeg = jpegCopy(of: url) {
            try? FileManager.default.removeItem(at: url)
            let name = jpeg.lastPathComponent
            file["url"] = pickedURL(name)
            file["name"] = ((file["name"] as? String).map { ($0 as NSString).deletingPathExtension } ?? "photo-\(index + 1)") + ".jpg"
            file["type"] = "image/jpeg"
        }
        if var live = file["live"] as? [String: Any], let motion = live["stored"] as? String {
            live["stored"] = nil
            if let captured = await movieCaptureDate(folder.appendingPathComponent(motion)) { live["captured"] = captured }
            file["live"] = live
        }
        if liveLost { file["liveLost"] = true }
        file["movie"] = nil
        return file
    }

    /// The still and the paired motion of a Live Photo, written as two files.
    nonisolated private static func copyLive(_ provider: NSItemProvider, index: Int, control: CopyControl, part: @escaping @Sendable (Double) -> Void) async -> [String: Any]? {
        let live: PHLivePhoto? = await withCheckedContinuation { continuation in
            let progress = provider.loadObject(ofClass: PHLivePhoto.self) { object, _ in
                continuation.resume(returning: object as? PHLivePhoto)
            }
            control.track(progress)
            watch(progress) { part($0 * 0.3) }
        }
        control.track(nil)
        guard let live, !control.cancelled else { return nil }
        let resources = PHAssetResource.assetResources(for: live)
        // The version the person sees (an edited Live Photo's own files), else the original.
        guard let still = resources.first(where: { $0.type == .fullSizePhoto }) ?? resources.first(where: { $0.type == .photo }),
              let motion = resources.first(where: { $0.type == .fullSizePairedVideo }) ?? resources.first(where: { $0.type == .pairedVideo }) else { return nil }
        let token = UUID().uuidString.prefix(8)
        let stillExt = (still.originalFilename as NSString).pathExtension.lowercased().nilIfEmpty ?? "heic"
        let motionExt = (motion.originalFilename as NSString).pathExtension.lowercased().nilIfEmpty ?? "mov"
        let stillName = "\(index)-\(token).\(stillExt)"
        let motionName = "\(index)-\(token)-live.\(motionExt)"
        guard await write(still, to: folder.appendingPathComponent(stillName), control: control, part: { part(0.3 + $0 * 0.2) }),
              await write(motion, to: folder.appendingPathComponent(motionName), control: control, part: { part(0.5 + $0 * 0.5) }) else {
            try? FileManager.default.removeItem(at: folder.appendingPathComponent(stillName))
            try? FileManager.default.removeItem(at: folder.appendingPathComponent(motionName))
            return nil
        }
        let base = ((provider.suggestedName ?? (still.originalFilename as NSString).deletingPathExtension).nilIfEmpty ?? "photo-\(index + 1)").replacingOccurrences(of: "/", with: "-")
        return [
            "url": pickedURL(stillName),
            "name": "\(base).\(stillExt)",
            "type": UTType(filenameExtension: stillExt)?.preferredMIMEType ?? "image/heic",
            "stored": stillName,
            "movie": false,
            "kind": "live",
            "live": [
                "url": pickedURL(motionName),
                "name": "\(base).\(motionExt)",
                "type": UTType(filenameExtension: motionExt)?.preferredMIMEType ?? "video/quicktime",
                "stored": motionName,
            ] as [String: Any],
        ]
    }

    /// One asset resource to a file (downloaded from iCloud when needed).
    nonisolated private static func write(_ resource: PHAssetResource, to url: URL, control: CopyControl, part: @escaping @Sendable (Double) -> Void) async -> Bool {
        try? FileManager.default.removeItem(at: url)
        let options = PHAssetResourceRequestOptions()
        options.isNetworkAccessAllowed = true
        options.progressHandler = { value in part(value) }
        let ok: Bool = await withCheckedContinuation { continuation in
            PHAssetResourceManager.default().writeData(for: resource, toFile: url, options: options) { error in
                continuation.resume(returning: error == nil)
            }
        }
        return ok && !control.cancelled
    }

    /// Reports a Progress's fraction (iCloud downloads) while it runs.
    nonisolated private static func watch(_ progress: Progress, _ report: @escaping @Sendable (Double) -> Void) {
        let box = ObservationBox()
        box.observation = progress.observe(\.fractionCompleted, options: [.new]) { p, _ in
            report(p.fractionCompleted)
            if p.isFinished || p.isCancelled { box.observation = nil }
        }
    }

    final class ObservationBox: @unchecked Sendable {
        var observation: NSKeyValueObservation?
    }

    nonisolated private static func copyRaw(_ provider: NSItemProvider, index: Int, control: CopyControl, part: @escaping @Sendable (Double) -> Void) async -> [String: Any]? {
        // V10.97: a video (Memory Studio) is copied as the movie file itself
        // (QuickTime / MPEG-4); its capture time is read from its header by the page.
        let movies: [UTType] = [.quickTimeMovie, .mpeg4Movie, .movie]
        // JPEG first (what a HEIC photo becomes in the compatible form), then
        // PNG, then any image the page can read.
        let images: [UTType] = [.jpeg, .png, .gif, .webP, .heic, .image]
        let isMovie = movies.contains(where: { provider.hasItemConformingToTypeIdentifier($0.identifier) }) && !provider.canLoadObject(ofClass: PHLivePhoto.self)
        let wanted: [UTType] = isMovie ? movies : images
        guard let type = wanted.first(where: { provider.hasItemConformingToTypeIdentifier($0.identifier) }) else { return nil }
        let result: [String: Any]? = await withCheckedContinuation { continuation in
            let progress = provider.loadFileRepresentation(forTypeIdentifier: type.identifier) { url, _ in
                guard let url else { return continuation.resume(returning: nil) }
                let ext = url.pathExtension.isEmpty ? (type.preferredFilenameExtension ?? "jpg") : url.pathExtension.lowercased()
                let stored = "\(index)-\(UUID().uuidString.prefix(8)).\(ext)"
                let target = folder.appendingPathComponent(stored)
                do {
                    try FileManager.default.copyItem(at: url, to: target)
                } catch {
                    return continuation.resume(returning: nil)
                }
                let mime = UTType(filenameExtension: ext)?.preferredMIMEType ?? (isMovie ? "video/quicktime" : "image/jpeg")
                let base = (provider.suggestedName ?? "\(isMovie ? "video" : "photo")-\(index + 1)").replacingOccurrences(of: "/", with: "-")
                continuation.resume(returning: [
                    "url": pickedURL(stored),
                    "name": "\(base).\(ext)",
                    "type": mime,
                    "stored": stored,
                    "movie": isMovie,
                    "kind": isMovie ? "video" : "photo",
                ])
            }
            control.track(progress)
            watch(progress, part)
        }
        control.track(nil)
        return control.cancelled ? nil : result
    }

    /// A picked photo's file, for the scheme handler (only our own names).
    nonisolated static func file(named name: String) -> URL? {
        guard !name.isEmpty, name.count < 80, name.allSatisfy({ $0.isLetter || $0.isNumber || $0 == "-" || $0 == "." }), !name.hasPrefix(".") else { return nil }
        let url = folder.appendingPathComponent(name)
        return FileManager.default.fileExists(atPath: url.path) ? url : nil
    }

    nonisolated static func clear() {
        try? FileManager.default.removeItem(at: folder)
    }

    private static func topController(_ webView: WKWebView?) -> UIViewController? {
        var top = webView?.window?.rootViewController
        while let next = top?.presentedViewController { top = next }
        return top
    }

    private var lastPart: (step: Int, part: Double, at: TimeInterval) = (-1, 0, 0)
    private func progress(id: String, done: Int, total: Int, part: Double) {
        // A download reports many times a second: at most ~8 updates a second.
        let now = Date().timeIntervalSince1970
        if done == lastPart.step && part > 0 && part < 1 && now - lastPart.at < 0.12 { return }
        lastPart = (done, part, now)
        let value = max(0, min(1, part.isFinite ? part : 0))
        webView?.evaluateJavaScript("window.capidayPhotosProgress && window.capidayPhotosProgress({id: \"\(id)\", done: \(done), total: \(total), part: \(String(format: "%.3f", value))})", completionHandler: nil)
    }

    private func reply(id: String, ok: Bool, error: String, files: [[String: Any]], missing: Int = 0, retry: Bool = false) {
        let payload: [String: Any] = ["id": id, "ok": ok, "error": error, "files": files, "missing": missing, "retry": retry]
        guard let data = try? JSONSerialization.data(withJSONObject: payload), let json = String(data: data, encoding: .utf8) else { return }
        webView?.evaluateJavaScript("window.capidayPhotosPicked && window.capidayPhotosPicked(\(json))", completionHandler: nil)
    }
}

private extension String {
    var nilIfEmpty: String? { isEmpty ? nil : self }
}
