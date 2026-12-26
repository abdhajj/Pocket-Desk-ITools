# Pocket Desk ITools

**An English and Arabic workspace for everyday office tasks, inventory checks and personal expenses.**

Windows 11 x64 · Android 8+ · Browser · **v1.0 preview**

[Quick start](#quick-start) · [Backup and sync](BACKUP.md) · [User guide](GUIDE.md) · [Android](ANDROID.md) · [Web deployment](WEB-DEPLOYMENT.md) · [Earlier demo video · v0.9](docs/trailer.mp4)

![Pocket Desk ITools desktop dashboard with sample tasks and shift information](docs/overview.png)

## Why I built it

Working in IT support and warehouse administration, I often had to follow a single discrepancy across several tools. A delivery note arrived as a screenshot, the stock count lived in a spreadsheet, and the follow-up had to make it into a handover.

I built Pocket Desk ITools to bring those steps together. You can read a screenshot locally, turn a line into a task, compare stock lists by item code and include the result in your daily report. The core tools work offline without an account.

## Quick start

Choose an edition below if you have the preview files, or [build from source](#build-from-source). On first launch, set your working days and shift hours. Choose **Try a sample workday** to explore with fictional records.

| Edition | Preview file | Getting started |
| --- | --- | --- |
| Windows | `PocketDesk-v1.0.exe` | Run with WebView2 installed. The portable app requests standard user permissions. |
| Android | `PocketDesk-Android-v1.0.apk` | Use an updated Android System WebView. Read the [upgrade notes](ANDROID.md) before installing. |
| Offline browser | `PocketDesk-Browser-v1.0.html` | Open the file in a modern browser. Keep the same file location and browser profile. |
| Hosted web app | `PocketDesk-Web-v1.0.zip` | Extract and serve the static files on an approved HTTPS origin. |

The Windows preview is unsigned. The Android preview uses a test key. Follow your organization's software policy on managed devices. See [IT review](IT-REVIEW.md) and [release signing](signing/README.md).

## What's new in 1.0

### From receipt to expense

Choose **Wallet → Scan receipt**, load an image and read the text. Review the suggested merchant, total, currency and date before saving. Schedule weekly or monthly income and expenses, and track balances separately across 16 currencies.

![Editable Wallet entry extracted from a sample receipt](docs/receipt.png)

### OneDrive backups and device sync

Under **Settings → OneDrive & backups**, confirm the destination and save a dated copy. Enable daily backups if you want them. On Windows, the app verifies the local file and the OneDrive client handles the upload. Check the client to confirm cloud delivery.

Optional sync checks for changes to tasks, notes and posted Wallet entries every minute while the app is running and unlocked. Deletions travel too. Conflicting edits require review. Both devices need access to a writable folder synchronized in both directions. If your Android provider cannot offer folder access, use manual export and import.

![Backup history and scheduling controls with a simulated folder](docs/vault.png)

### Weekly review and app lock

Compare completed tasks with the same days last week, find your most productive day and copy a summary for a handover. A device PIN can hide the main screen at startup and after five minutes of inactivity.

> **Privacy** — The PIN protects the main screen only. Workspace files, saved clips, backups and sync files can contain unencrypted personal data. Use a trusted private folder. Never commit real exports or signing keys.

## On your phone

<p><img src="docs/mobile.png" width="235" alt="Shift overview"> <img src="docs/quick.png" width="235" alt="Quick actions"> <img src="docs/mobile-wallet.png" width="235" alt="Wallet and monthly budget"></p>

Use **Add** to capture a task, note, transaction, screenshot or meeting. On desktop, press **Ctrl + K** to open command search.

## Everyday tools

| Area | Capabilities |
| --- | --- |
| Workday | Custom work days, overnight shifts, early countdown, daily overtime stopwatch, focus timer, calendar and activity reports |
| Notes and tasks | Priorities, recurring tasks, sticky notes, marked meeting actions and daily summaries |
| Spreadsheets | Clean pasted data, review similar entries, compare sheets by key and export findings |
| Inventory | QR codes, Code 128, printable A4 label sheets, weight and unit calculations |
| Writing | Bilingual email templates, four offline English editing modes and optional local Ollama integration on compatible computers |
| Documents | Merge, split and rotate PDF files, watermark, number pages, add a drawn signature and organize file copies |
| Images | Resize, rotate, convert, deskew, adjust contrast and recognize English or Arabic text locally |
| Shortcuts | Text expansion, command search, saved clips, themes, favorite tools and dashboard widgets |

![Meeting notes converted into editable actions](docs/meeting.png)

## Arabic interface

![Arabic wallet with a right-to-left layout](docs/arabic.png)

Switch languages from the toolbar. Personal content remains in its original language. Some example content and technical messages are in English.

## Upgrading from v0.9

Export your workspace before upgrading. Windows reuses the existing WorkMate profile. Android v1.0 installs alongside v0.9 under a separate preview ID. Import the previous backup and check your balances and tasks before removing the old app. A full restore replaces the receiving workspace. Use **Merge records** to review individual items instead.

See [backup and recovery](BACKUP.md) for what transfers between devices. Clipboard monitoring is optional on Windows. OCR runs locally. Optional AI writing actions require a separately configured local Ollama service.

## Build from source

Start in the repository root. Edit the shared interface in index.html, theme.css and the JavaScript modules. Use Go 1.24.4 or later for Windows and Python 3.9 or later for web packaging. See [Android build instructions](ANDROID.md) for the Android Studio project.

### Windows PowerShell

```powershell
go mod download
.\build.cmd
```

### Browser and Android assets

```sh
python package_web.py
python -m http.server 8143 --bind 127.0.0.1 --directory dist
```

Open [the local preview](http://127.0.0.1:8143/). The script generates the single HTML file and hosted ZIP and refreshes the bundled Android interface. The generated Android asset is included so the Android Studio project can be opened independently.

### Tests

```sh
go test drive.go drive_test.go preferences.go preferences_test.go recovery.go recovery_test.go writer.go writer_test.go
```

The browser interface was exercised in Chromium with controlled dates, simulated phone widths, mixed currencies and backup files. The Windows binary was cross-compiled and its permission manifest inspected. The Android APK was packaged and signature-verified. Actual OS launch, device file pickers, tray controls, notifications, cloud integration and Android Studio builds still need native testing. The v0.9 trailer features the shared UI rendered at desktop and phone widths with fictional data.

## Project map

| Path | Purpose |
| --- | --- |
| android/ | Android Studio project, Java WebView host and system file pickers |
| main.go, host.go, desktop_windows.go, panels_windows.go | Windows application, embedded assets, hotkey, clipboard and native panels |
| upgrade.js, drive.go | Backup, sync, app lock, weekly insights, receipt parsing and recurrence |
| preferences.go, recovery.go, writer.go | Settings, recovery and optional writing service |
| daily.js, editions.js | Schedule, Wallet, quick actions, mobile navigation and record merge |
| plus.js, studio.js, tools.js | Dashboard, office workflows, PDFs, OCR and image tools |
| arabic.js, theme.css | Localization and responsive layout |
| web/, package_web.py | Icons, web manifest, offline cache and packaging |
| assets/, docs/ | Bundled libraries, language files, screenshots and trailer |

## Author and licensing

**Abdelrahman Alhajj** · AI-assisted personal IT portfolio project.

See [third-party notices](Notices.txt). No open-source license has been selected for the original application code. Please use fictional data in bug reports and omit private workspace files.

The Android Studio wrapper is distributed under the [Apache License 2.0](android/GRADLE-LICENSE.txt). The screenshots use fictional records. [Testing checklist](docs/TESTING.md)
