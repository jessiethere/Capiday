import Foundation
import UniformTypeIdentifiers
import WebKit
import LittleDaysCore

/// Serves the bundled Web app to the WKWebView shell.
///
/// Routes mirror `tools/preview.py` so the iPhone shell and the localhost
/// preview load byte-for-byte the same HTML/CSS/JavaScript:
/// - `/shared/<name>.json`, `/library/<fonts|stickers|scenes|photos|music|keepers>/<file>`, `/assets/<name>.jpg`
///   come from the LittleDaysCore bundle (`SharedResources`, same allow-lists);
/// - everything else comes from `WebApp/`, a copy of `Public/` kept in sync by
///   `tools/sync_native_web.py` (checked by `tests/test_native_shell.py`).
enum LittleDaysWebResources {
    static let scheme = "littledays"
    static let host = "app"
    #if DEBUG
    /// Debug timing: when the process started, so page milestones can be logged as "+ms since launch".
    static let launchedAt: TimeInterval = {
        var info = kinfo_proc(), size = MemoryLayout<kinfo_proc>.stride
        var mib: [Int32] = [CTL_KERN, KERN_PROC, KERN_PROC_PID, getpid()]
        guard sysctl(&mib, 4, &info, &size, nil, 0) == 0 else { return Date().timeIntervalSince1970 }
        let start = info.kp_proc.p_un.__p_starttime
        return TimeInterval(start.tv_sec) + TimeInterval(start.tv_usec) / 1_000_000
    }()
    #endif
    static var startURL: URL { URL(string: "\(scheme)://\(host)/index.html?shell=ios")! }

    /// Release builds always open the bundled app. Debug builds can follow the
    /// running localhost preview instead (Xcode → Scheme → Arguments:
    /// `-LittleDaysDevServer http://127.0.0.1:8080`), so a Mac simulator shows
    /// the same live page as the Windows browser without re-syncing files.
    static var launchURL: URL {
        #if DEBUG
        if let value = UserDefaults.standard.string(forKey: "LittleDaysDevServer"),
           let url = URL(string: value), ["http", "https"].contains(url.scheme ?? "") {
            return url
        }
        #endif
        return startURL
    }

    static func response(forPath rawPath: String) throws -> (data: Data, mimeType: String) {
        let path = rawPath.isEmpty || rawPath == "/" ? "/index.html" : rawPath
        let parts = path.split(separator: "/").map(String.init)
        // Never allow traversal or hidden files out of the bundle.
        guard !parts.isEmpty, !parts.contains(where: { $0 == ".." || $0.hasPrefix(".") }) else {
            throw CocoaError(.fileNoSuchFile)
        }
        switch parts[0] {
        case "shared" where parts.count == 2 && parts[1].hasSuffix(".json"):
            return (try SharedResources.data(named: String(parts[1].dropLast(5))), "application/json; charset=utf-8")
        case "library" where parts.count == 3:
            return (try SharedResources.libraryData(category: parts[1], filename: parts[2]), mimeType(for: parts[2]))
        case "assets" where parts.count == 2 && parts[1].hasSuffix(".jpg"):
            return (try SharedResources.mediaData(named: String(parts[1].dropLast(4))), "image/jpeg")
        default:
            guard let root = Bundle.module.url(forResource: "WebApp", withExtension: nil) else {
                throw CocoaError(.fileNoSuchFile)
            }
            let file = parts.reduce(root) { $0.appendingPathComponent($1) }
            return (try Data(contentsOf: file), mimeType(for: file.lastPathComponent))
        }
    }

    static func mimeType(for filename: String) -> String {
        switch (filename as NSString).pathExtension.lowercased() {
        case "html": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "ttf": return "font/ttf"
        case "mp3": return "audio/mpeg"
        case "txt": return "text/plain; charset=utf-8"
        default: return "application/octet-stream"
        }
    }
}

/// `littledays://app/...` handler. A fixed custom origin keeps the Web app's
/// LocalStorage metadata and IndexedDB media in one stable WebKit data store.
final class LittleDaysSchemeHandler: NSObject, WKURLSchemeHandler {
    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url, url.host == LittleDaysWebResources.host else {
            urlSchemeTask.didFailWithError(URLError(.badURL))
            return
        }
        // V10.78: a backup in the app's iCloud folder, read by the page to restore it
        // (only our own backup file names; nothing else in the container).
        if url.path.hasPrefix("/__icloud/") {
            let name = String(url.path.dropFirst("/__icloud/".count))
            // CAP-204 · Round 8: "Range: bytes=a-b" → only those bytes (206),
            // read from disk; the page reads a large backup piece by piece
            // instead of holding the whole file (2 × its size before).
            if let range = urlSchemeTask.request.value(forHTTPHeaderField: "Range") {
                guard let file = LittleDaysICloudBackup.file(named: name),
                      let total = (try? file.resourceValues(forKeys: [.fileSizeKey]).fileSize).map(Int64.init),
                      let (from, to) = CapidayByteRange.parse(range, total: total),
                      let handle = try? FileHandle(forReadingFrom: file) else {
                    let refused = HTTPURLResponse(url: url, statusCode: 416, httpVersion: "HTTP/1.1", headerFields: ["Content-Length": "0", "Cache-Control": "no-store"])!
                    urlSchemeTask.didReceive(refused)
                    urlSchemeTask.didFinish()
                    return
                }
                defer { try? handle.close() }
                guard (try? handle.seek(toOffset: UInt64(from))) != nil, let data = try? handle.read(upToCount: Int(to - from + 1)), data.count == Int(to - from + 1),
                      let response = HTTPURLResponse(url: url, statusCode: 206, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": "application/octet-stream", "Content-Length": String(data.count), "Content-Range": "bytes \(from)-\(to)/\(total)", "Cache-Control": "no-store"]) else {
                    urlSchemeTask.didFailWithError(URLError(.cannotOpenFile))
                    return
                }
                urlSchemeTask.didReceive(response)
                urlSchemeTask.didReceive(data)
                urlSchemeTask.didFinish()
                return
            }
            guard let file = LittleDaysICloudBackup.file(named: name), let data = try? Data(contentsOf: file, options: .mappedIfSafe),
                  let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": "application/vnd.capiday.backup+zip", "Content-Length": String(data.count), "Cache-Control": "no-store"]) else {
                urlSchemeTask.didFailWithError(URLError(.fileDoesNotExist))
                return
            }
            urlSchemeTask.didReceive(response)
            var at = 0
            while at < data.count {
                let end = min(at + 4 << 20, data.count)
                urlSchemeTask.didReceive(data.subdata(in: at..<end))
                at = end
            }
            urlSchemeTask.didFinish()
            return
        }
        // V10.81: a photo just picked in the photo library (LittleDaysPhotoPicker),
        // read once by the page and handed to its own file input.
        if url.path.hasPrefix(LittleDaysPhotoPicker.route) {
            let name = String(url.path.dropFirst(LittleDaysPhotoPicker.route.count))
            guard let file = LittleDaysPhotoPicker.file(named: name), let data = try? Data(contentsOf: file, options: .mappedIfSafe),
                  let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "image/jpeg", "Content-Length": String(data.count), "Cache-Control": "no-store"]) else {
                urlSchemeTask.didFailWithError(URLError(.fileDoesNotExist))
                return
            }
            urlSchemeTask.didReceive(response)
            urlSchemeTask.didReceive(data)
            urlSchemeTask.didFinish()
            return
        }
        let status: Int
        let body: Data
        let type: String
        do {
            let resource = try LittleDaysWebResources.response(forPath: url.path)
            (status, body, type) = (200, resource.data, resource.mimeType)
        } catch {
            (status, body, type) = (404, Data("Not found".utf8), "text/plain; charset=utf-8")
        }
        let headers = ["Content-Type": type, "Content-Length": String(body.count), "Cache-Control": "no-cache"]
        guard let response = HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: headers) else {
            urlSchemeTask.didFailWithError(URLError(.cannotParseResponse))
            return
        }
        urlSchemeTask.didReceive(response)
        urlSchemeTask.didReceive(body)
        urlSchemeTask.didFinish()
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {}

}
