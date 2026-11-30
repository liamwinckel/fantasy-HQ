import SwiftUI

/// SHS Fantasy HQ for iPhone: the public edition of the web app in a native shell.
/// Updates to the web app reach the app without a new App Store build.
@main
struct FantasyHQApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
                .preferredColorScheme(.dark)
        }
    }
}

enum AppConfig {
    /// The public edition (Sleeper projections + SHS models only; no FantasyPros data).
    static let home = URL(string: "https://liamwinckel.github.io/fantasy-HQ/")!
    static let host = "liamwinckel.github.io"
    static let pathPrefix = "/fantasy-HQ"
    static let background = Color(red: 10 / 255, green: 10 / 255, blue: 10 / 255)
    static let accent = Color(red: 1, green: 214 / 255, blue: 10 / 255)
}
