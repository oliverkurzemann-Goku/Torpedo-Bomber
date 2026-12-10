import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private var graphicsHealth: GraphicsHealth?
    private var gamepadBridge: GamepadBridge?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        let bridge = CAPBridgeViewController()
        window?.rootViewController = bridge
        window?.makeKeyAndVisible()
        // Phase 6 of GRAPHICS-PLAN.md: thermal state and memory warnings -> game.
        bridge.loadViewIfNeeded()
        if let webView = bridge.webView {
            graphicsHealth = GraphicsHealth(webView: webView)
            // Build 312: controller read natively, so it keeps working when the page loses the window focus.
            gamepadBridge = GamepadBridge(webView: webView)
        }

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
