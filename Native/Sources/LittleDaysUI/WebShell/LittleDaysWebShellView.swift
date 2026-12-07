import LocalAuthentication
import SwiftUI
import UIKit
import WebKit

/// The Capiday iPhone app: a thin SwiftUI shell around the same Web app
/// that the localhost preview shows (http://localhost:8080). Every feature —
/// Journal Studio, Moments, Day Detail, Growth, books, media, backup — comes
/// from the shared HTML/CSS/JavaScript, so the iPhone app never falls behind.
public struct LittleDaysWebShellView: View {
    public init() {}

    @Environment(\.scenePhase) private var scenePhase
    @ObservedObject private var privacy = LittleDaysPrivacy.shared

    public var body: some View {
        LittleDaysWebView()
            .ignoresSafeArea()
            .background(Color(red: 248 / 255, green: 245 / 255, blue: 239 / 255))
            // App lock on: the app switcher shows a plain cover, not the journal.
            .overlay {
                if privacy.lockEnabled && scenePhase != .active {
                    ZStack {
                        Color(red: 246 / 255, green: 241 / 255, blue: 231 / 255)
                        Text("Capiday").font(.system(size: 30, weight: .regular, design: .serif))
                            .foregroundStyle(Color(red: 47 / 255, green: 42 / 255, blue: 38 / 255))
                    }
                    .ignoresSafeArea()
                }
            }
    }
}

#if DEBUG
/// Debug builds only: page errors (uncaught exceptions, rejected promises,
/// console.error/warn, failed script/style loads) and four startup milestones
/// (web view created, document start, DOMContentLoaded, home rendered) go to
/// the Xcode console and the system log as "[LittleDays JS] +<ms since launch> …",
/// so a blank or slow start can be diagnosed without Safari's Web Inspector.
/// Read them from the Simulator with:
///   xcrun simctl spawn booted log show --last 5m --predicate 'eventMessage CONTAINS "[LittleDays JS]"'
/// Release builds don't include it.
final class LittleDaysDebugConsole: NSObject, WKScriptMessageHandler {
    static let name = "littleDaysDebug"

    static func install(in controller: WKUserContentController) {
        let source = """
        (() => {
          const post = (kind, parts) => {
            try {
              const text = parts.map((p) => p instanceof Error ? (p.stack || p.message) : typeof p === "string" ? p : JSON.stringify(p)).join(" ");
              window.webkit.messageHandlers.littleDaysDebug.postMessage(kind + ": " + text);
            } catch (_) {}
          };
          addEventListener("error", (e) => {
            if (e.target && e.target !== window && (e.target.src || e.target.href)) post("load failed", [e.target.src || e.target.href]);
            else post("error", [e.message + " @ " + e.filename + ":" + e.lineno + ":" + e.colno, e.error || ""]);
          }, true);
          addEventListener("unhandledrejection", (e) => post("unhandled rejection", [e.reason]));
          post("milestone", ["document start"]);
          addEventListener("DOMContentLoaded", () => post("milestone", ["DOMContentLoaded"]));
          const waitHome = setInterval(() => {
            if (document.querySelector("#navigation [data-page]")) { clearInterval(waitHome); post("milestone", ["home rendered"]); }
          }, 50);
          for (const level of ["error", "warn"]) {
            const original = console[level].bind(console);
            console[level] = (...args) => { post(level, args); original(...args); };
          }
        })();
        """
        controller.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        controller.add(LittleDaysDebugConsole(), name: name)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        NSLog("[LittleDays JS] +%.0f ms %@", (Date().timeIntervalSince1970 - LittleDaysWebResources.launchedAt) * 1000, String(describing: message.body))
    }
}
#endif

/// Whether the Web app's lock is on (told by the page through the bridge;
/// only ever changed on the main thread).
final class LittleDaysPrivacy: ObservableObject {
    static let shared = LittleDaysPrivacy()
    @Published var lockEnabled = false
}

/// The page's app lock asks iOS for Face ID / Touch ID here and gets the
/// answer back; Capiday never sees the face or fingerprint itself.
@MainActor
final class LittleDaysLockBridge: NSObject, WKScriptMessageHandler {
    static let name = "littleDaysLock"
    weak var webView: WKWebView?

    /// "faceID", "touchID" or "" — given to the page at start.
    nonisolated static func biometry() -> String {
        let context = LAContext()
        guard context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: nil) else { return "" }
        switch context.biometryType {
        case .faceID: return "faceID"
        case .touchID: return "touchID"
        default: return ""
        }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == Self.name, let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        if type == "state" {
            LittleDaysPrivacy.shared.lockEnabled = (body["on"] as? Bool) == true
            return
        }
        guard type == "unlock" else { return }
        let reason = (body["reason"] as? String).flatMap { $0.isEmpty ? nil : $0 } ?? "Unlock Capiday"
        let context = LAContext()
        // No system passcode fallback: the page's own keypad is the fallback.
        context.localizedFallbackTitle = ""
        context.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, localizedReason: reason) { ok, _ in
            Task { @MainActor [weak self] in
                self?.webView?.evaluateJavaScript("window.littleDaysBiometricResult && window.littleDaysBiometricResult(\(ok ? "true" : "false"))", completionHandler: nil)
            }
        }
    }
}

/// V10.17 · Captain's Playroom: a light tap of the Taptic Engine when Captain
/// catches the yarn ball or is poked. The page only asks; nothing is sent back.
@MainActor
final class LittleDaysHaptics: NSObject, WKScriptMessageHandler {
    static let name = "littleDaysHaptics"
    private let light = UIImpactFeedbackGenerator(style: .light)

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == Self.name else { return }
        light.impactOccurred()
    }
}

/// V10.69 · Where the keyboard really starts. On iOS 27 the page scrolls
/// itself when the keyboard opens and could no longer tell the keyboard was
/// up, so the text bar (Aa 样式 · B I U S · 完成) stayed under iOS's own bar
/// above the keyboard (⌃ ⌄ ✓). The keyboard frame iOS reports includes that
/// bar: the page gets the keyboard's top in the web view, in points (= CSS
/// px), and 0 when it goes away.
@MainActor
final class LittleDaysKeyboard: NSObject {
    weak var webView: WKWebView?

    func start(_ webView: WKWebView) {
        self.webView = webView
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(changed(_:)), name: UIResponder.keyboardWillChangeFrameNotification, object: nil)
        center.addObserver(self, selector: #selector(hidden(_:)), name: UIResponder.keyboardWillHideNotification, object: nil)
        // V10.70 · Again once the keyboard has finished moving, so the page
        // measures the final layout (not the one at the start of the slide).
        center.addObserver(self, selector: #selector(changed(_:)), name: UIResponder.keyboardDidChangeFrameNotification, object: nil)
        center.addObserver(self, selector: #selector(hidden(_:)), name: UIResponder.keyboardDidHideNotification, object: nil)
    }

    @objc private func changed(_ note: Notification) {
        guard let webView, let window = webView.window,
              let end = (note.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? NSValue)?.cgRectValue else { return }
        let frame = webView.convert(end, from: window.screen.coordinateSpace)
        send(frame.minY >= webView.bounds.maxY || frame.height < 1 ? 0 : max(1, frame.minY - webView.bounds.minY))
    }

    @objc private func hidden(_ note: Notification) { send(0) }

    private func send(_ top: CGFloat) {
        webView?.evaluateJavaScript("window.capidayKeyboard && window.capidayKeyboard(\(Int(top.rounded())))", completionHandler: nil)
    }
}

/// QA r2 (CAP-080) · When the app leaves the screen (app switcher, Home,
/// lock), the page is asked to write what is being edited at once
/// (`window.capidaySaveNow`, the same save as leaving the page), and iOS is
/// asked for a little time to finish that write — so swiping the app away
/// right after 完成 does not lose the last change. Nothing else changes.
@MainActor
final class LittleDaysSaveOnLeave {
    static let shared = LittleDaysSaveOnLeave()
    private weak var webView: WKWebView?
    private var observers: [NSObjectProtocol] = []
    private var task: UIBackgroundTaskIdentifier = .invalid

    func start(_ webView: WKWebView) {
        self.webView = webView
        guard observers.isEmpty else { return }
        for name in [UIApplication.willResignActiveNotification, UIApplication.didEnterBackgroundNotification] {
            observers.append(NotificationCenter.default.addObserver(forName: name, object: nil, queue: .main) { [weak self] _ in
                MainActor.assumeIsolated { self?.saveNow() }
            })
        }
    }

    private func saveNow() {
        guard let webView else { return }
        if task == .invalid {
            task = UIApplication.shared.beginBackgroundTask(withName: "capiday-save") { [weak self] in
                MainActor.assumeIsolated { self?.finish() }
            }
        }
        webView.callAsyncJavaScript("return window.capidaySaveNow ? await window.capidaySaveNow() : true", arguments: [:], in: nil, in: .page) { [weak self] _ in
            // A short moment more for WebKit to put LocalStorage on disk.
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) {
                MainActor.assumeIsolated { self?.finish() }
            }
        }
    }

    private func finish() {
        guard task != .invalid else { return }
        UIApplication.shared.endBackgroundTask(task)
        task = .invalid
    }
}

struct LittleDaysWebView: UIViewRepresentable {
    func makeCoordinator() -> LittleDaysWebCoordinator { LittleDaysWebCoordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.setURLSchemeHandler(LittleDaysSchemeHandler(), forURLScheme: LittleDaysWebResources.scheme)
        // Persistent store: journal metadata (LocalStorage) and media (IndexedDB) survive relaunches.
        configuration.websiteDataStore = .default()
        configuration.allowsInlineMediaPlayback = true
        // V10.50 (P0 video import): with `.all`, iOS WebKit also would not load a
        // video's or sound's details without a fresh tap, so the first import
        // right after the photo picker timed out (`media-timeout`) and only the
        // retry (a tap) worked. Nothing in the app starts sound on its own:
        // every clip and the music play only from a tap (Public/app.js).
        configuration.mediaTypesRequiringUserActionForPlayback = []
        // Lets the shared CSS drop the "web preview" phone frame and use real safe areas.
        let marker = WKUserScript(
            source: "window.littleDaysBiometry = '\(LittleDaysLockBridge.biometry())'; document.documentElement.dataset.shell = 'ios'; document.documentElement.dataset.biometric = window.littleDaysBiometry; window.capidayFiles = { saveBackup: 1, icloud: 1, photos: 1, savePhoto: 1, saveVideo: 1, saveJPEG: 1, livePhotos: 1, pickCancel: 1, streamBackup: 1, rangeRestore: 1 };",
            injectionTime: .atDocumentStart,
            forMainFrameOnly: true
        )
        configuration.userContentController.addUserScript(marker)
        // App lock: Face ID / Touch ID and the app switcher cover.
        let lockBridge = LittleDaysLockBridge()
        configuration.userContentController.add(lockBridge, name: LittleDaysLockBridge.name)
        // Daily reminder: local notifications (V7.6).
        configuration.userContentController.add(LittleDaysReminders.shared, name: LittleDaysReminders.name)
        // Captain's Playroom: a light tap (V10.17).
        configuration.userContentController.add(LittleDaysHaptics(), name: LittleDaysHaptics.name)
        // Automatic backups to iCloud (V10.78 · DS-04…08).
        configuration.userContentController.add(LittleDaysICloudBackup.shared, name: LittleDaysICloudBackup.name)
        // 从相册选择: the system photo library, opened straight away (V10.81).
        configuration.userContentController.add(LittleDaysPhotoPicker.shared, name: LittleDaysPhotoPicker.name)
        // 把这一页存成图片: straight into the Photos app (V10.82).
        configuration.userContentController.add(LittleDaysPhotoSaver.shared, name: LittleDaysPhotoSaver.name)
        // CAP-204 · Round 8: large backups written to disk in pieces, checked, then handed on.
        configuration.userContentController.addScriptMessageHandler(LittleDaysBackupStream.shared, contentWorld: .page, name: LittleDaysBackupStream.name)
        LittleDaysBackupStream.shared.clearLeftovers()

        let webView = WKWebView(frame: .zero, configuration: configuration)
        lockBridge.webView = webView
        LittleDaysReminders.shared.webView = webView
        LittleDaysICloudBackup.shared.webView = webView
        LittleDaysPhotoPicker.shared.webView = webView
        LittleDaysPhotoSaver.shared.webView = webView
        LittleDaysBackupStream.shared.webView = webView
        LittleDaysBackupStream.shared.coordinator = context.coordinator
        context.coordinator.keyboard.start(webView)
        // QA r2 (CAP-080): going to the app switcher / Home writes the journal now.
        LittleDaysSaveOnLeave.shared.start(webView)
        webView.uiDelegate = context.coordinator
        webView.navigationDelegate = context.coordinator
        webView.isOpaque = false
        webView.backgroundColor = .clear
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsBackForwardNavigationGestures = false
        #if DEBUG
        if #available(iOS 16.4, *) { webView.isInspectable = true }
        LittleDaysDebugConsole.install(in: configuration.userContentController)
        NSLog("[LittleDays JS] +%.0f ms native: web view created, loading %@", (Date().timeIntervalSince1970 - LittleDaysWebResources.launchedAt) * 1000, LittleDaysWebResources.launchURL.absoluteString)
        #endif
        webView.load(URLRequest(url: LittleDaysWebResources.launchURL))
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {}
}

/// Native behaviour the Web app relies on: `alert`/`confirm` dialogs (used to
/// protect manual layouts, Moments and restores), microphone recording,
/// downloads for backups/PNG export, and keeping the app on its own origin.
@MainActor
final class LittleDaysWebCoordinator: NSObject, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate, UIDocumentPickerDelegate {
    private var downloads: [ObjectIdentifier: URL] = [:]
    // V10.69 · tells the page where the keyboard (with iOS's own bar) starts.
    let keyboard = LittleDaysKeyboard()
    // V10.67 · A backup being saved with the system "Save to Files" panel.
    private var pendingBackup: (source: URL, size: Int, webView: WKWebView)?

    // MARK: JavaScript dialogs

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(alert, from: webView, fallback: completionHandler)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let english = Locale.preferredLanguages.first?.hasPrefix("en") == true
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: english ? "Cancel" : "取消", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: english ? "OK" : "确定", style: .default) { _ in completionHandler(true) })
        present(alert, from: webView) { completionHandler(false) }
    }

    // MARK: Microphone (voice notes). iOS still asks the person via NSMicrophoneUsageDescription.

    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        // V10.50: the app's own page gets the microphone without WebKit's extra
        // in-app question every launch; iOS itself still asks once
        // (NSMicrophoneUsageDescription) and the person can turn it off in Settings.
        let ownOrigin = origin.protocol == LittleDaysWebResources.scheme || origin.host == LittleDaysWebResources.launchURL.host
        decisionHandler(ownOrigin && type == .microphone ? .grant : .deny)
    }

    // MARK: The page's process ended (Round 6, CAP-172)

    /// iOS can end the web page's own process (memory pressure, or a page that
    /// froze). The web view then stays blank, which looks like a crash with no
    /// way back. Load the app again: what was written is already in the page's
    /// own storage (drafts are kept while typing), and the start of the app
    /// finds an unfinished page by itself.
    ///
    /// Round 7 (CAP-227): reloading is capped. Within 5 minutes the page is
    /// opened again by itself twice (at once, then after 3 s); if it ends a
    /// third time, nothing reloads by itself any more (a start that ends the
    /// page every time would otherwise reload for ever). A screen over the
    /// page says the journal is still on this iPhone and offers two ways on,
    /// each only from a tap: open again as usual, or open in safe mode
    /// (`safe=1`: no photos read at the start and no background jobs; see
    /// Public/app.js). Nothing is cleared, reset or written here.
    private var terminations: [Date] = []
    private weak var recoveryView: UIView?
    static let reloadWindow: TimeInterval = 300
    static let automaticReloads = 2
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        // CAP-204: a backup that was being written is dropped (its `.partial` deleted).
        LittleDaysBackupStream.shared.abandon()
        let now = Date()
        terminations = terminations.filter { now.timeIntervalSince($0) < Self.reloadWindow } + [now]
        let count = terminations.count
        if count > Self.automaticReloads {
            NSLog("[LittleDays] web content process ended (%d in 5 min); not reloading by itself, showing the recovery screen", count)
            showRecovery(over: webView)
            return
        }
        let wait: TimeInterval = count <= 1 ? 0 : 3
        NSLog("[LittleDays] web content process ended (%d in 5 min); reloading in %.0f s", count, wait)
        let url = LittleDaysWebResources.launchURL
        DispatchQueue.main.asyncAfter(deadline: .now() + wait) { [weak webView] in
            webView?.load(URLRequest(url: url))
        }
    }

    /// The safe-mode address: the same page with `safe=1` added.
    static func safeURL(_ url: URL) -> URL {
        guard var parts = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return url }
        var items = (parts.queryItems ?? []).filter { $0.name != "safe" }
        items.append(URLQueryItem(name: "safe", value: "1"))
        parts.queryItems = items
        return parts.url ?? url
    }

    private func showRecovery(over webView: WKWebView) {
        recoveryView?.removeFromSuperview()
        let english = Locale.preferredLanguages.first?.hasPrefix("en") == true
        let cover = UIView()
        cover.backgroundColor = UIColor(red: 0.98, green: 0.96, blue: 0.93, alpha: 1)
        cover.translatesAutoresizingMaskIntoConstraints = false
        cover.accessibilityIdentifier = "capiday-recovery"

        let title = UILabel()
        title.text = english ? "Capiday stopped a few times" : "开铺手帐刚才停了几次"
        title.font = .preferredFont(forTextStyle: .title2)
        title.adjustsFontForContentSizeCategory = true
        title.numberOfLines = 0
        title.textAlignment = .center
        let body = UILabel()
        body.text = english
            ? "Your journal, photos and unfinished pages are still on this iPhone; nothing was cleared. Open it again, or open it in safe mode (photos are not read this time, so it uses less memory)."
            : "你的手帐、照片和没写完的页都还在这台 iPhone 上，没有被清空。可以再打开一次；如果还是停，可以用简单模式打开（这次先不读照片，用的内存更少）。"
        body.font = .preferredFont(forTextStyle: .body)
        body.adjustsFontForContentSizeCategory = true
        body.numberOfLines = 0
        body.textAlignment = .center
        body.textColor = .secondaryLabel

        func button(_ text: String, filled: Bool, action: @escaping () -> Void) -> UIButton {
            var config: UIButton.Configuration = filled ? .filled() : .bordered()
            config.title = text
            config.cornerStyle = .large
            config.baseBackgroundColor = filled ? UIColor(red: 0.18, green: 0.16, blue: 0.15, alpha: 1) : nil
            config.baseForegroundColor = filled ? .white : UIColor(red: 0.18, green: 0.16, blue: 0.15, alpha: 1)
            let b = UIButton(configuration: config, primaryAction: UIAction { _ in action() })
            b.heightAnchor.constraint(greaterThanOrEqualToConstant: 48).isActive = true
            return b
        }
        let again = button(english ? "Open again" : "重新打开", filled: true) { [weak self, weak webView] in
            guard let webView else { return }
            self?.recoveryView?.removeFromSuperview()
            webView.load(URLRequest(url: LittleDaysWebResources.launchURL))
        }
        again.accessibilityIdentifier = "capiday-recovery-again"
        let safe = button(english ? "Open in safe mode" : "简单模式打开", filled: false) { [weak self, weak webView] in
            guard let webView else { return }
            self?.recoveryView?.removeFromSuperview()
            webView.load(URLRequest(url: Self.safeURL(LittleDaysWebResources.launchURL)))
        }
        safe.accessibilityIdentifier = "capiday-recovery-safe"

        let stack = UIStackView(arrangedSubviews: [title, body, again, safe])
        stack.axis = .vertical
        stack.spacing = 16
        stack.setCustomSpacing(28, after: body)
        stack.translatesAutoresizingMaskIntoConstraints = false
        cover.addSubview(stack)
        webView.addSubview(cover)
        NSLayoutConstraint.activate([
            cover.leadingAnchor.constraint(equalTo: webView.leadingAnchor),
            cover.trailingAnchor.constraint(equalTo: webView.trailingAnchor),
            cover.topAnchor.constraint(equalTo: webView.topAnchor),
            cover.bottomAnchor.constraint(equalTo: webView.bottomAnchor),
            stack.leadingAnchor.constraint(equalTo: cover.safeAreaLayoutGuide.leadingAnchor, constant: 28),
            stack.trailingAnchor.constraint(equalTo: cover.safeAreaLayoutGuide.trailingAnchor, constant: -28),
            stack.centerYAnchor.constraint(equalTo: cover.safeAreaLayoutGuide.centerYAnchor),
        ])
        recoveryView = cover
    }

    // MARK: Debug: open a screen from the command line

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        #if DEBUG
        // Debug builds only (Release never reads it): launched with
        // `-LittleDaysTap "<css selector>||<css selector>"`, the shell taps those
        // elements one after another once the page is ready, so a Simulator
        // screenshot of Calendar, the shelf or Journal Studio can be taken
        // without touching the screen (tools/mac/sim-shots.sh). It only clicks
        // what a person could tap; it reads and sends nothing.
        // `-LittleDaysCheck <path of a .js file on the Mac>` (V10.35 layout check
        // in iOS WebKit with the iPhone's own fonts): runs that file's body as
        // an async function in the page and prints what it returns, so
        // `xcrun simctl launch --console` shows the result. Debug only, like the taps.
        if let path = UserDefaults.standard.string(forKey: "LittleDaysCheck"), let body = try? String(contentsOfFile: path, encoding: .utf8) {
            webView.callAsyncJavaScript(body, arguments: [:], in: nil, in: .page) { result in
                switch result {
                case .success(let value): print("LittleDaysCheck:", value ?? "null")
                case .failure(let error): print("LittleDaysCheck failed:", error)
                }
            }
            return
        }
        guard let steps = UserDefaults.standard.string(forKey: "LittleDaysTap"), !steps.isEmpty else { return }
        // A step "upload:<input selector>|<file path on the Mac>|<mime>" (P0
        // media test, Debug only) gives that test file to the page's own file
        // input, as the photo picker would; everything after that is the app's
        // real import and save path. Several files: paths joined by ","
        // (V10.29 Quick Edit check: two photos at once, like the picker).
        // "wait:<ms>" pauses. Others are taps.
        let selectors: [Any] = steps.components(separatedBy: "||").map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }.map { step -> Any in
            guard step.hasPrefix("upload:") else { return step }
            let parts = String(step.dropFirst(7)).components(separatedBy: "|")
            guard parts.count == 3 else { return "wait:10" }
            let files: [[String: String]] = parts[1].components(separatedBy: ",").compactMap { path in
                guard let bytes = FileManager.default.contents(atPath: path) else { return nil }
                return ["name": (path as NSString).lastPathComponent, "b64": bytes.base64EncodedString()]
            }
            guard !files.isEmpty else { return "wait:10" }
            return ["selector": parts[0], "mime": parts[2], "files": files]
        }
        guard let data = try? JSONSerialization.data(withJSONObject: selectors), let list = String(data: data, encoding: .utf8) else { return }
        let script = """
        void (async (steps) => {
          const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
          for (let i = 0; i < 150 && !document.querySelector('#navigation [data-page]'); i++) await wait(100);
          for (const step of steps) {
            if (typeof step === 'string' && step.startsWith('wait:')) { await wait(Number(step.slice(5)) || 0); continue; }
            const selector = typeof step === 'string' ? step : step.selector;
            let el = null;
            for (let i = 0; i < 50 && !(el = document.querySelector(selector)); i++) await wait(100);
            if (el && typeof step !== 'string') {
              const files = new DataTransfer();
              for (const one of step.files) {
                const bin = atob(one.b64), bytes = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                files.items.add(new File([bytes], one.name, { type: step.mime }));
              }
              el.files = files.files;
              el.dispatchEvent(new Event('change', { bubbles: true }));
            } else if (el) el.click();
            await wait(800);
          }
        })(\(list));
        """
        webView.evaluateJavaScript(script, completionHandler: nil)
        #endif
    }

    // MARK: Navigation and downloads

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, preferences: WKWebpagePreferences, decisionHandler: @escaping (WKNavigationActionPolicy, WKWebpagePreferences) -> Void) {
        if navigationAction.shouldPerformDownload {
            decisionHandler(.download, preferences)
            return
        }
        guard let url = navigationAction.request.url else {
            decisionHandler(.cancel, preferences)
            return
        }
        // App pages and Blob/data URLs stay inside; license links open in Safari.
        if ["littledays", "blob", "data", "about"].contains(url.scheme ?? "") || url.host == LittleDaysWebResources.launchURL.host {
            decisionHandler(.allow, preferences)
        } else {
            UIApplication.shared.open(url)
            decisionHandler(.cancel, preferences)
        }
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        // target="_blank" links (license notices): show them in the same view.
        if navigationAction.targetFrame == nil, let url = navigationAction.request.url {
            if url.scheme == LittleDaysWebResources.scheme { webView.load(navigationAction.request) }
            else { UIApplication.shared.open(url) }
        }
        return nil
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = self
    }

    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) {
        download.delegate = self
    }

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let safeName = suggestedFilename.replacingOccurrences(of: "/", with: "-")
        // V10.67: a backup is written to a temporary file first; the person then
        // chooses where it goes (Files / iCloud Drive / another app's folder).
        // The app's own Documents folder is deleted with the app, so it is no
        // backup at all. PNG exports and other files still land in Documents.
        let isBackup = Self.isBackup(safeName)
        // V10.78: an automatic backup goes to a temporary file, then into iCloud (no panel).
        let isAuto = LittleDaysICloudBackup.isAutoBackup(safeName)
        let folder = isAuto
            ? FileManager.default.temporaryDirectory.appendingPathComponent("capiday-auto", isDirectory: true)
            : isBackup
            ? FileManager.default.temporaryDirectory.appendingPathComponent("capiday-backup", isDirectory: true)
            : FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let destination = folder.appendingPathComponent(safeName.isEmpty ? "Capiday-Export" : safeName)
        try? FileManager.default.removeItem(at: destination)
        downloads[ObjectIdentifier(download)] = destination
        completionHandler(destination)
    }

    static func isBackup(_ name: String) -> Bool {
        name.hasPrefix("Capiday-Backup-") && (name.hasSuffix(".json") || name.hasSuffix(".capiday"))
    }

    func downloadDidFinish(_ download: WKDownload) {
        guard let url = downloads.removeValue(forKey: ObjectIdentifier(download)), let webView = download.webView else { return }
        if LittleDaysICloudBackup.isAutoBackup(url.lastPathComponent) {
            LittleDaysICloudBackup.shared.save(url)
            return
        }
        if Self.isBackup(url.lastPathComponent) {
            let size = (try? url.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? 0
            offerBackup(url, size: size, webView: webView)
            return
        }
        let share = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        share.popoverPresentationController?.sourceView = webView
        present(share, from: webView, fallback: {})
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        guard let url = downloads.removeValue(forKey: ObjectIdentifier(download)) else { return }
        if LittleDaysICloudBackup.isAutoBackup(url.lastPathComponent) {
            try? FileManager.default.removeItem(at: url)
            LittleDaysICloudBackup.shared.failed(url.lastPathComponent, err: "write")
            return
        }
        // A backup that could not even be written here (most often: no space).
        if Self.isBackup(url.lastPathComponent), let webView = download.webView {
            let space = (error as NSError).code == NSFileWriteOutOfSpaceError || (error as NSError).domain == NSPOSIXErrorDomain && (error as NSError).code == Int(ENOSPC)
            pendingBackup = (url, 0, webView)
            finishBackup(["status": "failed", "err": space ? "space" : "write"])
        }
    }

    // MARK: Save a backup to Files

    /// The system's own "save to Files" panel (export a copy) for a finished
    /// backup in a temporary folder. It tells us whether the person saved it
    /// and where — no guessing. Used for downloads (JSON backups, browsers'
    /// way) and for streamed `.capiday` backups (CAP-204, LittleDaysBackupStream).
    func offerBackup(_ url: URL, size: Int, webView: WKWebView) {
        let picker = UIDocumentPickerViewController(forExporting: [url], asCopy: true)
        picker.delegate = self
        picker.shouldShowFileExtensions = false
        pendingBackup = (url, size, webView)
        present(picker, from: webView) { [weak self] in self?.finishBackup(["status": "failed", "err": "present"]) }
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        guard let pending = pendingBackup, let saved = urls.first else { return finishBackup(["status": "failed", "err": "nourl"]) }
        // Check the copy that was written: same size as the backup made here.
        let scoped = saved.startAccessingSecurityScopedResource()
        defer { if scoped { saved.stopAccessingSecurityScopedResource() } }
        let values = try? saved.resourceValues(forKeys: [.fileSizeKey, .isUbiquitousItemKey])
        let size = values?.fileSize ?? -1
        let cloud = values?.isUbiquitousItem == true || saved.path.contains("/Mobile Documents/")
        // Where it went, in words the page can say: iCloud Drive, this iPhone
        // ("On My iPhone" is a folder iOS calls "File Provider Storage"), or
        // another provider; plus the folder inside it ("" at the top level).
        var folder = saved.deletingLastPathComponent().lastPathComponent
        // V10.78 · DS-12: "On My iPhone › Capiday" is this app's own Documents
        // (file sharing is on). A file there is deleted together with the app,
        // so the page says so instead of "safe if Capiday is deleted".
        let home = URL(fileURLWithPath: NSHomeDirectory()).resolvingSymlinksInPath().path
        let insideApp = saved.resolvingSymlinksInPath().path.hasPrefix(home + "/")
        let place: String
        if insideApp && !cloud {
            place = "app"
        } else if cloud {
            place = "icloud"
            if folder == "com~apple~CloudDocs" || folder == "Documents" { folder = "" }
        } else if saved.path.contains("/File Provider Storage") {
            place = "phone"
            if folder == "File Provider Storage" { folder = "" }
        } else {
            place = "other"
        }
        finishBackup([
            "status": "saved",
            "verified": size == pending.size && size > 0,
            "size": size,
            "expected": pending.size,
            "place": place,
            "folder": folder,
            "cloud": cloud,
        ])
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        finishBackup(["status": "cancelled"])
    }

    private func finishBackup(_ result: [String: Any]) {
        guard let pending = pendingBackup else { return }
        pendingBackup = nil
        try? FileManager.default.removeItem(at: pending.source) // the temporary copy only
        let json = (try? JSONSerialization.data(withJSONObject: result)).flatMap { String(data: $0, encoding: .utf8) } ?? "{\"status\":\"failed\"}"
        pending.webView.evaluateJavaScript("window.capidayBackupSaved && window.capidayBackupSaved(\(json))", completionHandler: nil)
    }

    // MARK: Helpers

    private func present(_ controller: UIViewController, from webView: WKWebView, fallback: @escaping () -> Void) {
        var top = webView.window?.rootViewController
        while let presented = top?.presentedViewController { top = presented }
        guard let top else {
            fallback()
            return
        }
        top.present(controller, animated: true)
    }
}
