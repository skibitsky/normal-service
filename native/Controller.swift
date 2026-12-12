import AppKit
import GameController
import WebKit

/// Convert the Apple extended controller profile into the same physical button
/// order used in the web build. Send only changed inputs to the local game view.
@MainActor
final class ControllerBridge: NSObject {
    private weak var view: WKWebView?
    private var timer: Timer?
    private var previous: String?
    private weak var current: GCController?
    private var identifier = 0
    private var armed = true
    private let simulated: GCController?

    init(view: WKWebView, testing: Bool) {
        self.view = view
        self.simulated = testing ? GCController.withExtendedGamepad() : nil
        super.init()
        if testing { return }
        let center = NotificationCenter.default
        for name in [Notification.Name.GCControllerDidConnect, .GCControllerDidDisconnect,
                     NSApplication.didBecomeActiveNotification, NSApplication.didResignActiveNotification] {
            center.addObserver(self, selector: #selector(deviceChanged(_:)), name: name, object: nil)
        }
        refresh()
    }

    @objc private func deviceChanged(_ notification: Notification) {
        refresh()
    }

    private func refresh() {
        let needed = NSApp.isActive && GCController.controllers().contains { $0.extendedGamepad != nil }
        if needed && timer == nil {
            let clock = Timer(timeInterval: 1.0 / 60.0, target:self, selector:#selector(frame(_:)), userInfo:nil, repeats:true)
            RunLoop.main.add(clock, forMode:.common)
            timer = clock
        } else if !needed {
            timer?.invalidate()
            timer = nil
            if NSApp.isActive { disconnect() }
            else if current != nil { neutral() }
        }
        if needed { poll() }
    }

    @objc private func frame(_ timer: Timer) {
        poll()
    }

    private func poll() {
        guard NSApp.isActive && view?.window?.isKeyWindow == true else {
            if current != nil { neutral() }
            return
        }
        let pads = GCController.controllers().filter { $0.extendedGamepad != nil }
        let best = pads.first { $0 === GCController.current } ?? pads.first
        if let best { sample(best) } else { disconnect() }
    }

    private func neutral() {
        armed = false
        if let current { post(style:style(current), mask:0, axes:[0,0,0,0]) }
    }

    private func disconnect() {
        guard current != nil || previous != nil else { return }
        current = nil
        previous = nil
        armed = true
        view?.evaluateJavaScript("window.radioPad?.(null,0,[],0)")
    }

    private func style(_ pad: GCController) -> String {
        if pad.extendedGamepad is GCDualSenseGamepad || pad.extendedGamepad is GCDualShockGamepad { return "ps" }
        let category = (pad.productCategory + " " + (pad.vendorName ?? "")).lowercased()
        if category.contains("dualsense") || category.contains("dualshock") || category.contains("playstation") {return "ps"}
        if category.contains("nintendo") || category.contains("switch pro") {return "switch"}
        return "xbox"
    }

    private func sample(_ pad: GCController) {
        guard let p = pad.extendedGamepad else { return }
        if current !== pad {
            current = pad
            identifier += 1
            previous = nil
        }
        let buttons: [GCControllerButtonInput?] = [
            p.buttonA,p.buttonB,p.buttonX,p.buttonY,p.leftShoulder,p.rightShoulder,p.leftTrigger,p.rightTrigger,
            p.buttonOptions,p.buttonMenu,p.leftThumbstickButton,p.rightThumbstickButton,
            p.dpad.up,p.dpad.down,p.dpad.left,p.dpad.right
        ]
        let mask = buttons.enumerated().reduce(0) { bits,pair in
            pair.element?.isPressed == true ? bits | (1 << pair.offset) : bits
        }
        let axes = [p.leftThumbstick.xAxis.value,-p.leftThumbstick.yAxis.value,
                    p.rightThumbstick.xAxis.value,-p.rightThumbstick.yAxis.value].map {
            abs($0) < 0.06 || !$0.isFinite ? Float(0) : ($0 * 1024).rounded() / 1024
        }
        if !armed {
            if mask == 0 && axes.allSatisfy({abs($0) < 0.18}) {armed = true}
            return
        }
        post(style:style(pad), mask:mask, axes:axes)
    }

    private func post(style:String, mask:Int, axes:[Float]) {
        guard let view else { return }
        let message = "window.radioPad?.('\(style)',\(mask),\(axes),\(identifier))"
        if message == previous {return}
        previous = message
        view.evaluateJavaScript("typeof window.radioPad==='function' && (\(message),true)") { [weak self] value, _ in
            if value as? Bool != true && self?.previous == message { self?.previous = nil }
        }
    }

    /// The offline self-check exercises the same input conversion as a real pad.
    func testPress(_ button:String) {
        guard let simulated, let profile=simulated.extendedGamepad else {return}
        let input = button == "notebook" ? profile.leftShoulder : profile.buttonA
        input.setValue(1)
        sample(simulated)
        input.setValue(0)
        sample(simulated)
    }
}
