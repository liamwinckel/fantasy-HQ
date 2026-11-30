# Fantasy HQ for iPhone

Native SwiftUI shell around the **public edition** of the web app (https://liamwinckel.github.io/fantasy-HQ/):
splash screen, offline screen with retry, native haptics, external links open in Safari, settings kept between
launches, and a refresh when you come back after 30+ minutes. Web updates reach the app without a new build.

## Run it

```bash
git clone https://github.com/liamwinckel/fantasy-HQ.git ~/Documents/Apps/fantasy-hq   # or: git pull
open ~/Documents/Apps/fantasy-hq/ios/FantasyHQ.xcodeproj
```

In Xcode: select the **FantasyHQ** target → *Signing & Capabilities* → pick your Team, then run on your iPhone.
Bundle ID: `com.liamwinckel.fantasyhq` · iOS 17+ · Xcode 16+.
