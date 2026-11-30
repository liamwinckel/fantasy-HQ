import SwiftUI

struct ContentView: View {
    @StateObject private var web = WebModel()

    var body: some View {
        ZStack {
            AppConfig.background.ignoresSafeArea()

            WebView(model: web)
                .ignoresSafeArea()
                .opacity(web.loaded ? 1 : 0)

            if !web.loaded && !web.failed {
                Splash()
                    .transition(.opacity)
            }

            if web.failed {
                Offline { web.retry() }
                    .transition(.opacity)
            }
        }
        .animation(.easeOut(duration: 0.25), value: web.loaded)
        .animation(.easeOut(duration: 0.25), value: web.failed)
    }
}

private struct Splash: View {
    @State private var pulse = false

    var body: some View {
        VStack(spacing: 20) {
            Image("Logo")
                .resizable()
                .scaledToFit()
                .frame(width: 112, height: 112)
                .scaleEffect(pulse ? 1.0 : 0.94)
                .animation(.easeInOut(duration: 0.9).repeatForever(autoreverses: true), value: pulse)
            ProgressView()
                .tint(AppConfig.accent)
        }
        .onAppear { pulse = true }
    }
}

private struct Offline: View {
    let retry: () -> Void

    var body: some View {
        VStack(spacing: 14) {
            Image("Logo")
                .resizable()
                .scaledToFit()
                .frame(width: 72, height: 72)
                .opacity(0.6)
            Text("Can't reach Fantasy HQ")
                .font(.headline)
                .foregroundStyle(.white)
            Text("Check your connection and try again.")
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Button(action: retry) {
                Text("Try again")
                    .font(.headline)
                    .foregroundStyle(.black)
                    .padding(.horizontal, 28)
                    .padding(.vertical, 12)
                    .background(AppConfig.accent, in: Capsule())
            }
            .padding(.top, 6)
        }
        .padding(32)
    }
}

#Preview {
    ContentView()
}
