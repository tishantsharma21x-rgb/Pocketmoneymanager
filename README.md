# Pocket Money Manager - Android project

A Capacitor project that wraps the Pocket Money Manager web app in a native Android shell.
The web app is already bundled (offline, no internet needed) and copied into `android/`,
so you can open `android/` in Android Studio and build an APK straight away.

## What you need once

- **Android Studio** (Ladybug 2024.2.1 or newer). It brings JDK 21 and the Android SDK manager.
- In Android Studio: **Settings > Languages & Frameworks > Android SDK**, install **Android 15 (API 35)**.
- **Node.js 20 or newer** (only if you want to change the app or rebuild the web files).

## Build an APK (easiest: Android Studio)

1. Start Android Studio, choose **Open**, and select the `android` folder inside this project.
2. Wait for "Gradle sync" to finish (first time it downloads Gradle and libraries; needs internet).
3. Menu **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
4. When the notification appears, click **locate**. The file is:
   `android/app/build/outputs/apk/debug/app-debug.apk`
5. Copy it to your phone and open it (allow "Install unknown apps" for your file manager),
   or plug the phone in with USB debugging on and press the green Run button.

## Build an APK without Android Studio

**Option A: GitHub builds it for you (nothing to install).**
1. Create a free account at github.com and make a new **private** repository.
2. Upload everything in this folder to it (on the repo page: Add file > Upload files; drag in the contents of this folder, including the hidden `.github` folder).
3. Open the **Actions** tab. The "Build Android APK" workflow starts by itself (or choose it and press **Run workflow**).
4. After about 5-10 minutes open the finished run and download **PocketMoneyManager-apk** at the bottom. Unzip it to get `app-debug.apk`, then install it on your phone.

**Option B: command-line tools only (no Studio).**
1. Install JDK 21 and the Android "command-line tools" (developer.android.com/studio, section "Command line tools only").
2. Accept licences and install the SDK parts:
   `sdkmanager --licenses` then `sdkmanager "platform-tools" "platforms;android-35" "build-tools;35.0.0"`
3. Set `ANDROID_HOME` to the SDK folder, then run `cd android && ./gradlew assembleDebug`.

## Build an APK from the command line

```
cd android
# Linux/macOS (needs JDK 21 and ANDROID_HOME pointing to your Android SDK)
./gradlew assembleDebug
# Windows
gradlew.bat assembleDebug
```

Output: `android/app/build/outputs/apk/debug/app-debug.apk`

## Publish on Google Play (signed release)

1. In Android Studio: **Build > Generate Signed Bundle / APK**, choose **Android App Bundle**.
2. Create a keystore when asked and keep it and its passwords safe (you need the same one for every update).
3. Upload the `.aab` in the Play Console. Before the first release, change the app id
   (`com.pocketmoney.manager`) to your own, in `capacitor.config.json` and
   `android/app/build.gradle` (`namespace` and `applicationId`), and rename the folders under
   `android/app/src/main/java/` to match.

## Change the app, then rebuild

```
npm install            # first time only
# edit web-src/app.jsx (the whole app lives there)
npm run sync           # rebuilds www/ and copies it into android/
npm run open           # opens Android Studio
```

`npm run apk` does the sync and then builds the debug APK in one step.

## Project layout

| Path | What it is |
| --- | --- |
| `web-src/app.jsx` | The app source (React) |
| `web-src/build.mjs` | Builds `www/` with no network: Tailwind CSS, app script, local libraries and fonts |
| `web-src/native.js` | Connects the Android back button to the app |
| `www/` | Generated web files |
| `android/` | The native Android project (open this in Android Studio) |
| `capacitor.config.json` | App id, name and window settings |

## How it differs from the web version

- **Backup:** the web version could save to Claude's cloud. Here, Settings and Stats have
  **Copy backup / Restore**: copy the backup text somewhere safe and paste it back to restore,
  for example on a new phone.
- **Data location:** your data is stored inside the app on the phone. Uninstalling the app
  erases it, so copy a backup first.
- **Full screen:** the app already fills the screen, so the browser full-screen option is hidden.
- **Back button:** closes the open panel, goes to the previous screen, and leaves the app from Home.

## Not tested

This project was generated and checked in a desktop browser with a simulated Android shell.
It has not been compiled into an APK or run on a phone or emulator. The system-bar spacing
(`adjustMarginsForEdgeToEdge: "force"` in `capacitor.config.json`), haptics, sounds and
swipe gestures are the things to check first on a real device.


---

# iOS version

The same app runs on iPhone through Capacitor. The Xcode project is in `ios/`.
Apple only lets Xcode on a Mac build iOS apps, so there are three ways to get it on a phone.

## Option A: build in the cloud (no Mac)

1. Push this project to GitHub. The **Build iOS app (unsigned IPA)** workflow starts by itself, or run it from the Actions tab.
2. When it finishes, download **PocketMoneyManager-ios-unsigned-ipa** from the bottom of the run page and unzip it.
3. The IPA is **unsigned**, so iOS will not open it as it is. Sign and install it with a tool that uses your own Apple ID:
   - **Sideloadly** (Windows or Mac): plug in the iPhone, drag the IPA in, enter your Apple ID.
   - **AltStore** or **SideStore**: install the app from the IPA through your computer.
   A free Apple ID works, but the app stops opening after 7 days and has to be installed again. A paid Apple Developer account ($99 a year) lasts a year.

## Option B: build on a Mac

```
npm install
npm run sync:ios        # builds the web files and runs pod install
npm run open:ios        # opens Xcode
```

In Xcode choose the **App** target, then Signing & Capabilities, pick your Team, and change the Bundle Identifier if it is already taken. Choose your iPhone and press Run. This needs Xcode 15 or newer and CocoaPods (`sudo gem install cocoapods`).

## Option C: App Store or TestFlight

Needs a paid Apple Developer account. In Xcode use Product, then Archive, then Distribute App. The app already has a 1024px icon, a dark launch screen and `ITSAppUsesNonExemptEncryption` set to false.

## What differs on iPhone

- The app is portrait only and always dark, so the status bar text stays white.
- Haptic taps are not available in iPhone web views, so the small vibrations are skipped.
- The cash sounds follow the ringer switch: they are silent when the phone is on silent.
- There is no back button, so use the swipe-back gesture from the left edge.
- Safe areas under the notch and the home bar are handled by the page itself.
- Backup works the same as on Android: Copy backup and Restore in Settings.
