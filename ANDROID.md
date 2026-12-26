# Pocket Desk ITools for Android

## Private build 1.0

The test APK targets Android SDK 35 with a minimum of Android 8.0 (API 26). Use a current Android System WebView. The package ID is `io.pocketdesk.itools.preview`. The APK has a private test signature. Back up your data before replacing or removing this app. Builds signed with another key cannot directly upgrade this test APK. Choose and secure a permanent signing key before distribution. Never commit a private key.

## Phone workflow

- Use the bottom navigation for Home, Tasks, Add, Wallet and Tools. Tools opens the complete tool list. The toolbar switches between English and Arabic.
- Tap Add to record an expense, log income, save a note, create a task, scan text or open meeting notes.
- Use Settings to export a private JSON file. Save it to a location you control using Android's document picker. On another device, choose Merge records to review incoming tasks, notes and wallet entries. Import backup instead replaces the full workspace after confirmation.
- The Android app embeds a standalone HTML interface in a Java WebView shell. It loads bundled content from a local intercepted HTTPS address. No internet or unrestricted storage permission is requested. An updated WebView is necessary for modern JavaScript and WebAssembly. Choose screenshots from files. Windows-specific shortcuts, clipboard monitoring, native snipping, system tray and Ollama are unavailable. Do not rely on reminders when Android suspends the app.

## Android Studio

Open the android directory in Android Studio with JDK 17, Android SDK 35, Gradle 8.9 and Android Gradle Plugin 8.7.3. The Gradle wrapper is included. Sync the project and build a debug APK, or run `gradlew.bat :app:assembleDebug` from that directory on Windows. First sync downloads build dependencies. The debug output is in app/build/outputs/apk/debug.

After editing shared HTML, JS or CSS, run `python package_web.py` from the repository root to refresh the Android assets before rebuilding. The supplied test APK was assembled with Android build tools 35 and Eclipse ECJ. The Android Studio build path and physical device behavior have not been verified.

## Remaining device tests

1. Install on a test phone. Check Android Back, keyboard resizing, display cutouts and portrait and landscape layouts.
2. Log a transaction, force close and reopen. Verify state survives. Try a JSON export and import through the Android picker.
3. Test local file selection, OCR, PDF and CSV output, Arabic text and an offline cold start.
4. Verify a two-device merge with duplicate IDs and conflicting edits. Verify the recovery copy.
5. Before an external release, review signing, privacy, component licenses and compatibility.


## Upgrade and sync

Export v0.9 before upgrading. Install the test APK side by side, then import into the new app. Settings → OneDrive & backups can retain access to a folder through the system picker. A writable folder shared in both directions is required for automated sync. Use Export workspace and upload the file manually when the provider only supports individual documents. Copies are plain JSON and the app PIN protects only the main screen.

## Permanent signing

Keep keys on your own machine. Run Create-ReleaseKey.ps1 once from the Android project with a JDK on PATH, or use an existing keystore. The script prompts locally and defaults to PocketDesk-release.p12 in your home folder. Securely back up the key and password separately. Use Android Studio's signed APK wizard with the release variant, or set POCKET_KEYSTORE to its absolute path and POCKET_STORE_PASSWORD via a private environment, then run gradlew.bat :app:assembleRelease. POCKET_KEY_ALIAS defaults to pocketdesk and POCKET_KEY_PASSWORD defaults to the store password. Without credentials the release variant is unsigned. Check with apksigner verify --verbose before use.

Release builds use io.pocketdesk.itools, the original v0.9 ID. A fresh key cannot update the original v0.9 install. Keep a verified backup and resolve the package conflict before switching. The preview and debug variants use the .preview suffix. Different test keys also cannot update one another. Never include private keys in shared projects.
