import SwiftUI
import Capacitor

/// The game's web view: registers our own plugin, and hides everything iOS would draw or do over a landscape shooter.
final class GameViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(GameCenterPlugin())
        UIApplication.shared.isIdleTimerDisabled = true      // thumbs on glass still count, but cut-scenes do not
    }
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { false }
    // first swipe from an edge belongs to the game; the second one to the system
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
}

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        GameViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
