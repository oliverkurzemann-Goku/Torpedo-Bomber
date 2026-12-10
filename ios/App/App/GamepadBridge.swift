import UIKit
import WebKit
import GameController

// Build 312: reads the game controller natively and hands it to the game page.
//
// On the iPad the Luna controller froze in flight after the 2nd or 3rd burst of gunfire: the page lost the window
// focus, and WebKit sends no more gamepad data to a page without focus ("CONTROLLER NOT RESPONDING? TAP THE SCREEN",
// Build 311). Apple's GameController framework does not depend on the web view's focus, so the app reads the pad here
// and pushes it into window.__nativePad (gamepad-input.js) in the Web Gamepad "standard" layout:
//   buttons 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 View, 9 Menu, 10 L3, 11 R3, 12-15 D-pad up/down/left/right, 16 Home
//   axes 0/1 left stick x/y, 2/3 right stick x/y (y positive = down, as in the web standard)
// Sent every display frame while something changes, otherwise ten times a second as a heartbeat; the page uses this
// data only while it is fresh (< 0.5 s), so Safari and a missing controller fall back to navigator.getGamepads().
final class GamepadBridge: NSObject {
    private weak var webView: WKWebView?
    private var link: CADisplayLink?
    private var lastState = ""
    private var lastSent: CFTimeInterval = 0
    private var hadPad = false

    init(webView: WKWebView) {
        self.webView = webView
        super.init()
        if #available(iOS 14.5, *) { GCController.shouldMonitorBackgroundEvents = true }
        // The display link holds this object for the life of the app (the bridge lives as long as the scene).
        let link = CADisplayLink(target: self, selector: #selector(tick(_:)))
        link.add(to: .main, forMode: .common)
        self.link = link
    }

    @objc private func tick(_ link: CADisplayLink) {
        guard let webView = webView else { return }
        guard let pad = GCController.controllers().first(where: { $0.extendedGamepad != nil }),
              let g = pad.extendedGamepad else {
            if hadPad {
                hadPad = false
                lastState = ""
                webView.evaluateJavaScript("window.__nativePad&&window.__nativePad(null)", completionHandler: nil)
            }
            return
        }
        hadPad = true
        let list: [GCControllerButtonInput?] = [
            g.buttonA, g.buttonB, g.buttonX, g.buttonY,
            g.leftShoulder, g.rightShoulder, g.leftTrigger, g.rightTrigger,
            g.buttonOptions, g.buttonMenu, g.leftThumbstickButton, g.rightThumbstickButton,
            g.dpad.up, g.dpad.down, g.dpad.left, g.dpad.right, g.buttonHome
        ]
        let values = list.map { String(format: "%.3f", $0?.value ?? 0) }.joined(separator: ",")
        let pressed = list.map { ($0?.isPressed ?? false) ? "1" : "0" }.joined(separator: ",")
        let axes = [g.leftThumbstick.xAxis.value, -g.leftThumbstick.yAxis.value,
                    g.rightThumbstick.xAxis.value, -g.rightThumbstick.yAxis.value]
            .map { String(format: "%.3f", $0) }.joined(separator: ",")
        let state = values + "|" + pressed + "|" + axes
        let now = link.timestamp
        if state == lastState && now - lastSent < 0.1 { return }
        lastState = state
        lastSent = now
        let rawName = pad.vendorName ?? "Controller"
        let name = String(rawName.unicodeScalars.filter {
            CharacterSet.alphanumerics.contains($0) || $0 == " " || $0 == "-"
        })
        let js = "window.__nativePad&&window.__nativePad({id:\"\(name)\",v:[\(values)],p:[\(pressed)],a:[\(axes)]})"
        webView.evaluateJavaScript(js, completionHandler: nil)
    }
}
