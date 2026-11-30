import SwiftUI
import UIKit
import WebKit

/// Owns the web view so SwiftUI state (splash, offline screen) can follow its loading.
@MainActor
final class WebModel: NSObject, ObservableObject {
    @Published var loaded = false
    @Published var failed = false

    let webView: WKWebView
    private let haptics = UIImpactFeedbackGenerator(style: .light)
    private var backgroundedAt: Date?

    override init() {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()          // keeps settings (username, leagues) between launches
        config.allowsInlineMediaPlayback = true
        config.applicationNameForUserAgent = "FantasyHQ-iOS"
        config.defaultWebpagePreferences.allowsContentJavaScript = true

        let wv = WKWebView(frame: .zero, configuration: config)
        wv.isOpaque = false
        wv.backgroundColor = UIColor(red: 10 / 255, green: 10 / 255, blue: 10 / 255, alpha: 1)
        wv.scrollView.backgroundColor = wv.backgroundColor
        wv.scrollView.contentInsetAdjustmentBehavior = .never   // the web app handles safe areas itself
        wv.allowsBackForwardNavigationGestures = true
        wv.allowsLinkPreview = false
        #if DEBUG
        if #available(iOS 16.4, *) { wv.isInspectable = true }    // Safari → Develop to debug on device
        #endif
        webView = wv
        super.init()

        config.userContentController.add(WeakHandler(self), name: "haptic")
        wv.navigationDelegate = self
        wv.uiDelegate = self
        haptics.prepare()
        wv.load(URLRequest(url: AppConfig.home))

        // Coming back after a while: refresh so scores and projections are current.
        NotificationCenter.default.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main) { [weak self] _ in
            Task { @MainActor in self?.backgroundedAt = Date() }
        }
        NotificationCenter.default.addObserver(forName: UIApplication.willEnterForegroundNotification, object: nil, queue: .main) { [weak self] _ in
            Task { @MainActor in
                guard let self, let at = self.backgroundedAt else { return }
                self.backgroundedAt = nil
                if self.failed { self.retry() } else if Date().timeIntervalSince(at) > 30 * 60 { self.webView.reload() }
            }
        }
    }

    func retry() {
        failed = false
        if webView.url == nil { webView.load(URLRequest(url: AppConfig.home)) } else { webView.reload() }
    }

    fileprivate func haptic(_ kind: String) {
        switch kind {
        case "success": UINotificationFeedbackGenerator().notificationOccurred(.success)
        case "medium": UIImpactFeedbackGenerator(style: .medium).impactOccurred()
        default: haptics.impactOccurred(); haptics.prepare()
        }
    }

    /// Pages of the app stay inside; everything else (sleeper.com, news) opens in Safari.
    fileprivate static func isInternal(_ url: URL) -> Bool {
        guard let host = url.host else { return url.scheme == "about" || url.scheme == "blob" || url.scheme == "data" }
        return host == AppConfig.host && url.path.hasPrefix(AppConfig.pathPrefix)
    }
}

extension WebModel: WKNavigationDelegate, WKUIDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = action.request.url else { return .cancel }
        // Only top-level page changes are checked; data requests (Sleeper API, NFLverse files) load normally.
        if action.targetFrame?.isMainFrame != false, !Self.isInternal(url), ["http", "https", "mailto", "tel"].contains(url.scheme ?? "") {
            _ = await UIApplication.shared.open(url)
            return .cancel
        }
        return .allow
    }

    // target="_blank" links
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url {
            if Self.isInternal(url) { webView.load(action.request) } else { UIApplication.shared.open(url) }
        }
        return nil
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        loaded = true
        failed = false
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { handle(error) }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { handle(error) }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }

    private func handle(_ error: Error) {
        if (error as NSError).code == NSURLErrorCancelled { return }
        if !loaded { failed = true }
    }
}

extension WebModel: WKScriptMessageHandler {
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "haptic" { haptic(message.body as? String ?? "light") }
    }
}

/// Breaks the retain cycle between the content controller and the model.
private final class WeakHandler: NSObject, WKScriptMessageHandler {
    weak var target: (any WKScriptMessageHandler)?
    init(_ target: any WKScriptMessageHandler) { self.target = target }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(controller, didReceive: message)
    }
}

struct WebView: UIViewRepresentable {
    @ObservedObject var model: WebModel
    func makeUIView(context: Context) -> WKWebView { model.webView }
    func updateUIView(_ uiView: WKWebView, context: Context) {}
}
