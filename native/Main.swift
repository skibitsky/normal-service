import AppKit
import WebKit

private let gameID = "it.sanvero.normal-service.v1"
private let preferenceKeys: Set<String> = [gameID, gameID + ".settings"]
private let title = "Normal Service"

@MainActor
final class RadioApp: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    private var window: NSWindow!
    private var web: WKWebView!
    private var QA = CommandLine.arguments.contains("--self-check")
    private var checkSteps = 0
    private var saved = false
    private var controller: ControllerBridge?

    func applicationDidFinishLaunching(_ note: Notification) {
        guard let file = Bundle.main.url(forResource: "Game", withExtension: "html"),
              let html = try? String(contentsOf: file, encoding: .utf8) else {
            let alert = NSAlert()
            alert.messageText = "The game file is missing."
            alert.informativeText = "Open the complete Normal Service app bundle or use the standalone HTML edition."
            alert.runModal()
            NSApp.terminate(self)
            return
        }
        let menu = NSMenu()
        let application = NSMenu()
        application.addItem(withTitle: "About " + title, action: #selector(NSApp.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        application.addItem(.separator())
        application.addItem(withTitle: "Hide " + title, action: #selector(NSApp.hide(_:)), keyEquivalent: "h")
        application.addItem(withTitle: "Quit " + title, action: #selector(NSApp.terminate(_:)), keyEquivalent: "q")
        let appMenu = NSMenuItem()
        appMenu.submenu = application
        menu.addItem(appMenu)
        let game = NSMenu(title: "Game")
        game.addItem(withTitle: "Pause or Resume", action: #selector(togglePause), keyEquivalent: "p").target = self
        let full = game.addItem(withTitle: "Toggle Full Screen", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
        full.keyEquivalentModifierMask = [.control, .command]
        game.addItem(withTitle: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        game.addItem(withTitle: "Close", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        let gameMenu = NSMenuItem()
        gameMenu.submenu = game
        menu.addItem(gameMenu)
        NSApp.mainMenu = menu

        let conf = WKWebViewConfiguration()
        conf.websiteDataStore = .nonPersistent()
        conf.mediaTypesRequiringUserActionForPlayback = []
        conf.userContentController.add(self, name: "radio")
        var data = [String:String]()
        if QA {
            data[gameID + ".settings"] = "{\"volume\":0}"
        } else {
            for id in preferenceKeys {
                data[id] = UserDefaults.standard.string(forKey:id)
            }
        }
        let json = (try? JSONSerialization.data(withJSONObject:data)).flatMap{String(data:$0,encoding:.utf8)} ?? "{}"
        let audioCheck = QA ? ";window.AudioContext=class extends window.AudioContext{constructor(...a){super(...a);window.checkAudio=this}};window.addEventListener('error',e=>window.__failure=e.message);window.addEventListener('unhandledrejection',e=>window.__failure=String(e.reason));" : ""
        let inject = WKUserScript(source:"window.__local = " + json + audioCheck, injectionTime:.atDocumentStart, forMainFrameOnly:true)
        conf.userContentController.addUserScript(inject)

        web = WKWebView(frame:.zero, configuration:conf)
        web.navigationDelegate = self
        web.underPageBackgroundColor = NSColor(srgbRed:0.065,green:0.1,blue:0.131,alpha:1)
        let screen = NSScreen.main?.visibleFrame.size ?? NSSize(width:1360,height:880)
        let width = min(screen.width * 0.88, min((screen.height-62)*1.6, 1664))
        let frame = NSRect(x:0,y:0,width:width,height:width/1.6)
        window = NSWindow(contentRect:frame, styleMask:[.titled,.resizable,.closable,.miniaturizable],backing:.buffered,defer:false)
        window.title = title
        window.appearance = NSAppearance(named:.darkAqua)
        window.backgroundColor = web.underPageBackgroundColor
        window.contentView = web
        window.contentMinSize = NSSize(width:848,height:560)
        window.isReleasedWhenClosed = false
        window.collectionBehavior = [.fullScreenPrimary]
        window.center()
        if QA {
            window.setContentSize(NSSize(width:1024,height:640))
            window.alphaValue = 0.04
            window.level = .floating
            window.orderFrontRegardless()
        } else {
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps:true)
        }
        window.makeFirstResponder(web)
        web.loadHTMLString(html, baseURL:nil)
        if QA {
            DispatchQueue.main.asyncAfter(deadline:.now()+20){ [weak self] in
                if self?.QA == true { print("Self-check timed out"); exit(2) }
            }
        }
    }

    @objc func togglePause() {
        web.evaluateJavaScript("if (!document.getElementById('front')) window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape'}))")
    }

    func userContentController(_ content: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame,
              let info = message.body as? [String:String],
              info["kind"] == "save", let key = info["id"], preferenceKeys.contains(key),
              let value = info["value"], value.utf8.count < 65536 else { return }
        if QA { saved = true; return }
        UserDefaults.standard.set(value, forKey:key)
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy)->Void) {
        decisionHandler(action.request.url?.scheme == "about" ? .allow : .cancel)
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        controller = ControllerBridge(view:webView, testing:QA)
        if QA { verify() }
    }
    private func verify() {
        guard QA else { return }
        checkSteps += 1
        let js = """
        (()=>{
          const q=s=>document.querySelector(s)
          if (window.__failure) return 'error ' + window.__failure
          if (q('.journal') && document.body.dataset.pad && q('#film').getContext('webgl2')){
            return 'ready ' + window.checkAudio?.state
          }
          if (q('#hud:not(.hidden)')&&q('.marker.current'))return 'notebook'
          if (q('#front button')||q('.slate button')||q('.line-view')||q('.chapter'))return 'press'
          return 'transition'
        })()
        """
        web.evaluateJavaScript(js) { [weak self] value, error in
            guard let self else { return }
            if let error { print(error); exit(1) }
            if let v=value as? String {
                if v.hasPrefix("error ") { print(v); exit(1) }
                if v == "press" || v == "notebook" { self.controller?.testPress(v) }
                if v == "ready running" && self.saved {
                    print("Verified macOS virtual gamepad through title, story and notebook. WebGL and save bridge OK. Audio",v)
                    self.QA=false
                    NSApp.terminate(self)
                    return
                }
                if self.checkSteps%8==1 { print("Checking",v) }
            }
            DispatchQueue.main.asyncAfter(deadline:.now()+0.22) {self.verify()}
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool { true }
}
@main
struct Main {
    @MainActor static func main() {
        let app = NSApplication.shared
        let delegate = RadioApp()
        app.delegate = delegate
        app.setActivationPolicy(CommandLine.arguments.contains("--self-check") ? .accessory : .regular)
        withExtendedLifetime(delegate) { app.run() }
    }
}
