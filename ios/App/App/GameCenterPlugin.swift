import Capacitor
import GameKit
import UIKit

/// Game Center real-time matches for the web game. JS side: src/net/gamecenter.js
///
/// JS → native   authenticate() · findMatch({min,max}) · send({to,data,reliable}) · disconnect()
/// native → JS   "data" {from,data} · "player" {id,connected} · "closed" {} · "invite" {}
///
/// Everything runs on the main queue: GameKit calls its delegates there, and so `match` never needs a lock.
@objc(GameCenterPlugin)
public class GameCenterPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GameCenterPlugin"
    public let jsName = "GameCenter"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "authenticate", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "findMatch", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "send", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "disconnect", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "submitScore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "loadScores", returnType: CAPPluginReturnPromise)
    ]

    private var match: GKMatch?
    private var matchReported = false
    private var findCall: CAPPluginCall?
    private var authCalls: [CAPPluginCall] = []
    private var authStarted = false
    private var pendingInvite: GKInvite?
    private var matchmaker: GKMatchmakerViewController?

    // MARK: sign-in

    @objc func authenticate(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if GKLocalPlayer.local.isAuthenticated { self.resolveAuth(call); return }
            self.authCalls.append(call)
            if self.authStarted {
                // GameKit only shows its sheet once per launch: a player who dismissed it has to sign in from Settings
                self.finishAuth()
                return
            }
            self.authStarted = true
            GKLocalPlayer.local.authenticateHandler = { [weak self] controller, _ in
                guard let self = self else { return }
                if let controller = controller {
                    self.bridge?.viewController?.present(controller, animated: true)
                    return
                }
                if GKLocalPlayer.local.isAuthenticated {
                    GKLocalPlayer.local.unregisterListener(self)
                    GKLocalPlayer.local.register(self)
                }
                self.finishAuth()
            }
        }
    }

    private func finishAuth() {
        let calls = authCalls
        authCalls = []
        calls.forEach { resolveAuth($0) }
    }

    private func resolveAuth(_ call: CAPPluginCall) {
        let me = GKLocalPlayer.local
        // multiplayer can be switched off by Screen Time / parental controls
        let allowed = me.isAuthenticated && !me.isMultiplayerGamingRestricted
        call.resolve(["ok": allowed, "name": me.isAuthenticated ? me.displayName : ""])
    }

    // MARK: ranking (the leaderboards are created in App Store Connect with these ids)

    @objc func submitScore(_ call: CAPPluginCall) {
        guard let board = call.getString("board"), let score = call.getInt("score") else { call.reject("board and score are required"); return }
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated else { call.reject("Not signed in"); return }
            GKLeaderboard.submitScore(score, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [board]) { error in
                if let error = error { call.reject(error.localizedDescription) } else { call.resolve() }
            }
        }
    }

    @objc func loadScores(_ call: CAPPluginCall) {
        guard let board = call.getString("board") else { call.reject("board is required"); return }
        let friends = call.getString("scope") == "friends"
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated else { call.reject("Not signed in"); return }
            GKLeaderboard.loadLeaderboards(IDs: [board]) { boards, error in
                guard let leaderboard = boards?.first else { call.reject(error?.localizedDescription ?? "No leaderboard"); return }
                leaderboard.loadEntries(for: friends ? .friendsOnly : .global, timeScope: .allTime, range: NSRange(location: 1, length: 50)) { local, entries, _, error in
                    if let error = error { call.reject(error.localizedDescription); return }
                    let row: (GKLeaderboard.Entry) -> [String: Any] = { e in
                        ["rank": e.rank, "name": e.player.displayName, "score": e.score, "me": e.player.gamePlayerID == GKLocalPlayer.local.gamePlayerID]
                    }
                    var result: [String: Any] = ["entries": (entries ?? []).map(row)]
                    if let local = local { result["me"] = row(local) }
                    call.resolve(result)
                }
            }
        }
    }

    // MARK: matchmaking

    @objc func findMatch(_ call: CAPPluginCall) {
        let minPlayers = call.getInt("min") ?? 2
        let maxPlayers = call.getInt("max") ?? 4
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated else { call.reject("Not signed in"); return }
            self.closeMatch()
            self.findCall?.reject("cancelled")
            self.findCall = call

            let controller: GKMatchmakerViewController?
            if let invite = self.pendingInvite {
                self.pendingInvite = nil
                controller = GKMatchmakerViewController(invite: invite)
            } else {
                let request = GKMatchRequest()
                request.minPlayers = minPlayers
                request.maxPlayers = min(maxPlayers, GKMatchRequest.maxPlayersAllowedForMatch(of: .peerToPeer))
                request.inviteMessage = "Water war! 90 seconds."
                controller = GKMatchmakerViewController(matchRequest: request)
            }
            guard let sheet = controller, let host = self.bridge?.viewController else {
                self.finishFind(error: "Could not open Game Center")
                return
            }
            sheet.matchmakerDelegate = self
            self.matchmaker = sheet
            host.present(sheet, animated: true)
        }
    }

    private func finishFind(error: String) {
        findCall?.reject(error)
        findCall = nil
    }

    private func dismissMatchmaker() {
        matchmaker?.dismiss(animated: true)
        matchmaker = nil
    }

    /// GameKit hands the match over before everybody is connected: report it once nobody is missing.
    private func reportIfComplete() {
        guard let match = match, !matchReported, match.expectedPlayerCount == 0, !match.players.isEmpty else { return }
        matchReported = true
        GKMatchmaker.shared().finishMatchmaking(for: match)
        let players = match.players.map { ["id": $0.gamePlayerID, "name": $0.displayName] }
        findCall?.resolve(["players": players])
        findCall = nil
    }

    // MARK: data

    @objc func send(_ call: CAPPluginCall) {
        let text = call.getString("data") ?? ""
        let to = call.getString("to") ?? ""
        let mode: GKMatch.SendDataMode = (call.getBool("reliable") ?? true) ? .reliable : .unreliable
        DispatchQueue.main.async {
            guard let match = self.match, let data = text.data(using: .utf8) else { call.reject("No match"); return }
            do {
                if to.isEmpty {
                    try match.sendData(toAllPlayers: data, with: mode)
                } else {
                    try match.send(data, to: match.players.filter { $0.gamePlayerID == to }, dataMode: mode)
                }
                call.resolve()
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func disconnect(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            GKMatchmaker.shared().cancel()
            self.dismissMatchmaker()
            self.finishFind(error: "cancelled")
            self.closeMatch()
            call.resolve()
        }
    }

    private func closeMatch() {
        match?.delegate = nil
        match?.disconnect()
        match = nil
        matchReported = false
    }
}

extension GameCenterPlugin: GKMatchmakerViewControllerDelegate {
    public func matchmakerViewControllerWasCancelled(_ viewController: GKMatchmakerViewController) {
        dismissMatchmaker()
        finishFind(error: "cancelled")
    }

    public func matchmakerViewController(_ viewController: GKMatchmakerViewController, didFailWithError error: Error) {
        dismissMatchmaker()
        finishFind(error: error.localizedDescription)
    }

    public func matchmakerViewController(_ viewController: GKMatchmakerViewController, didFind match: GKMatch) {
        dismissMatchmaker()
        self.match = match
        matchReported = false
        match.delegate = self
        reportIfComplete()
    }
}

extension GameCenterPlugin: GKMatchDelegate {
    public func match(_ match: GKMatch, didReceive data: Data, fromRemotePlayer player: GKPlayer) {
        guard match === self.match, let text = String(data: data, encoding: .utf8) else { return }
        notifyListeners("data", data: ["from": player.gamePlayerID, "data": text])
    }

    public func match(_ match: GKMatch, player: GKPlayer, didChange state: GKPlayerConnectionState) {
        guard match === self.match else { return }
        if state == .connected {
            reportIfComplete()
        } else if state == .disconnected {
            notifyListeners("player", data: ["id": player.gamePlayerID, "connected": false])
        }
    }

    public func match(_ match: GKMatch, didFailWithError error: Error?) {
        guard match === self.match else { return }
        finishFind(error: error?.localizedDescription ?? "Connection failed")
        closeMatch()
        notifyListeners("closed", data: [:])
    }
}

extension GameCenterPlugin: GKLocalPlayerListener {
    /// The player accepted a friend's invitation (from Messages, Game Center or the Dynamic Island).
    public func player(_ player: GKPlayer, didAccept invite: GKInvite) {
        pendingInvite = invite
        notifyListeners("invite", data: [:], retainUntilConsumed: true)
    }
}
