# Pocket Desk ITools v1.0 user guide

A local daily workspace for Windows 11 x64. The Windows edition is a Go application with an embedded HTML interface using Microsoft Edge WebView2 Runtime. It serves embedded interface assets on a private loopback port while open. No external server or account is needed for the core tools.


## Keep your existing workspace

1. Open v0.9 and use **Settings → Export workspace**. Keep a private copy outside the app. Close the old app.
2. Windows reuses the WorkMate profile. Open the new portable EXE and check your records. Avoid opening both versions together.
3. The Android preview installs alongside v0.9. Launch the new app from the installation screen, complete setup, then use **Settings → Import backup** to replace its starter workspace. Check your tasks, notes and balances before removing anything. For a new browser file, use the same export and import steps.
4. If the receiving workspace already contains important data, export that workspace too. Choose **Merge records** to bring in selected tasks, notes and transactions. A merge leaves schedules, preferences and budgets on the receiving device unchanged.

## Make your first OneDrive backup

- **Windows** — Sign in to the OneDrive desktop client. Launch Pocket Desk ITools and open **Settings → OneDrive & backups**. Check the full destination and account, especially if you have personal and work accounts. The app detects the first existing OneDrive, OneDriveConsumer or OneDriveCommercial environment path. Only proceed if it is the right private account. Click **Back up to OneDrive** and confirm.
- **Android** — Select **Choose folder** and grant access to a dedicated writable folder. OneDrive may be missing from the folder picker. In that case use **Export for OneDrive** or **Export workspace**, save a JSON file, then upload it using the OneDrive app. A local folder alone does not upload files.
- **Browser** — In a browser with directory access, choose the synced folder each session. Otherwise export the workspace and save it to OneDrive manually. Keep a separate backup before clearing browser storage.

The default Windows path beneath OneDrive is **Pocket Desk ITools → Vault**. A dated file includes the workspace database, including schedules, Wallet, settings, personal notes and saved clips. It excludes the PIN, device configuration, local recovery history, source documents, receipt photos and temporary edits. **Files are unencrypted.** Use only a private, trusted folder approved for this data.

The app verifies the folder copy by reading it back. Check the OneDrive client and the file in your OneDrive account separately to confirm upload. A disconnected client may queue uploads.

## Schedule and restore

Enable **Daily full backup** on each desired device. Adjust the time under **Recovery history**. The app checks once per minute when running and unlocked and catches up for the current day. A successful manual folder backup counts for that day. Timers can pause in the background. Android does not run a background service.

Open **Backup history** and choose a date. **Merge** lets you select records. **Restore** replaces your workspace after confirmation and pauses record sync. Always check the restored workspace before enabling sync again. Older folder backups stay until you remove them. The 14-copy retention limit is for local recovery history only. The native folder interfaces accept files up to 32 MiB. Browser and phone storage limits may be smaller.

## Optional record sync

1. Back up both devices. Use a dedicated private folder that is synchronized in both directions. On Android this requires a writable folder provider or a separate folder sync client. A manually uploaded file alone cannot provide automatic sync.
2. On the first device, choose **Sync now**. Wait for the file to reach the second device, then choose **Sync now** there. Verify a sample note both ways.
3. Enable **Auto-sync records every minute** on both. Leave the apps open and unlocked. Close editing dialogs to allow sync. Do not run two windows for the same workspace.
4. Tasks, notes and posted Wallet entries travel, including deletions. If edits diverge, select **Review conflicts**, compare versions and apply your choices. Publishing pauses until you resolve them. Independently created items have different IDs and can appear twice. Avoid editing or deleting Sync files by hand.
5. Budgets, schedules, device settings, PIN and saved clipboard content do not travel through record sync. Maintain a recurring payment on one device. If you cloned a full backup, stop duplicate schedules on secondary devices. Disable automatic writes on both devices to stop sharing. Existing cloud copies remain until removed separately.

## Everyday tools

- **Wallet → Scan receipt** opens OCR. Load a clear image, choose a language and read the text. Review merchant, total, currency, date and category before saving. Day-first and year-first dates are supported. Missing dates default to today. Ambiguous receipts need manual review.
- **Wallet → Add income / Add expense → Repeat** supports weekly and monthly entries. Start today or in the previous year. Confirm any catch-up entries. A payment on the 31st falls on the last day in a shorter month and returns to the 31st when possible. Stop future postings in **Recurring**. Editing one entry does not change future amounts.
- **Productivity → Weekly** compares completed tasks through the same day of the previous week. Copy the summary for a handover.
- **Settings → App lock** sets a device-specific PIN of 6–12 digits. The screen locks at launch, after five idle minutes and when Android hides the app. Use **Manage PIN** with the current PIN and leave both new fields empty to disable. Keep a private backup and remember your PIN. This covers the main interface only. Separate sticky windows, files, exports and local storage remain readable.

## Preview verification

The shared UI was tested in Chromium with two independent profiles and a simulated shared folder, including conflict review, restore and deletion. The Go folder tests passed and the APK signature was verified. Native Windows launch, Android provider behavior, real OneDrive upload, unattended timing and production signing still require device testing. Use fictional test data first.

## Start

Run PocketDesk-v1.0.exe on a machine with WebView2 Runtime installed. This personal build is unsigned. Follow your workplace software policy. If blocked, consult IT.

Choose **Try a sample workday** to add five fictional tasks and two notes. Settings lets you remove the samples and change your name or schedule. The default shift is 07:00 to 16:00. The progress bar follows your clock and does not record attendance.

## First launch and upgrades

The Windows version shares v0.9 storage. Export a backup in v0.9 Settings first, close v0.9 and open v1.0. The desktop app fills in new fields automatically. For a browser upgrade, restore the JSON backup in the new file. Avoid importing a backup over unsaved work. See [the backup guide](BACKUP.md) for optional folder sync.

## Version 0.9

Pocket Desk ITools is the new name for WorkMate. See ANDROID.md for device setup. Use Add on the phone or Ctrl + K and Quick add on desktop. In Wallet use Add income to log funds and Add expense to log spending. The balance covers all entries. The period filter changes spending, income, categories and CSV. Monthly budget sets one repeating cap per currency. For screenshot text, select a line and choose Create task. In Settings, Merge records previews a backup and lets you bring in selected tasks, notes and transactions. Import backup replaces the whole workspace.

## Version 0.8

Under Settings, check the edition and export your workspace before switching devices or editions. Use Import backup to restore the JSON file after reviewing the confirmation. Storage is separate per Windows user or browser origin. For the hosted web app, wait for Offline ready before disconnecting. The optional Install web app action appears when supported. On small screens, choose Tools to browse all pages. See WEB-DEPLOYMENT.md and IT-REVIEW.md for deployment requirements.

## Version 0.7

The first four writing modes use English rules by default. Quick polish handles common typos and spacing. Professional rewrite formats a business email. Fix grammar handles common agreement errors. Make shorter removes redundant phrases when possible. For free-form AI editing, select Ollama. Translation always requires a separately installed model. Previous result brings back the prior suggestion. Clear removes both drafts from the writing screen.

For Screenshot OCR, choose Open Snipping Tool on Windows, or use Print Screen or Win + Shift + S. Copy the snip, return and press Ctrl + V or select Paste screenshot. Drag over the preview to isolate text. Choose the language, layout and image enhancement, then Read text. For Arabic headings try Single line. Review even high-confidence text for missing spaces. The browser edition cannot launch the Windows tool.

Reset in Document scanner or Image toolbox closes the loaded photo shared by these two tools and clears its controls. A copy already sent to Screenshot OCR has its own Reset. Original files remain unchanged.

## Version 0.6

Choose a name, work days and the time range on first launch. End times earlier than the start mean the next day. Review your hours under Settings. The countdown uses the computer's local clock. Overtime starts when you press Start overtime on a day off or after work. Stop it before leaving. It counts elapsed time even if the app closes. The total resets at midnight and is intended only for a personal daily check.

In Wallet, choose a date and add a purchase, place, positive amount, currency and category. Use the pencil to edit or delete a record. The Day and Month tabs filter transactions, category totals and the CSV export. Currencies are separate. Full workspace copies contain these entries. OneDrive preferences exclude them.

## Version 0.5

The portable EXE requests the permissions of the launching user (asInvoker). Use your standard Windows account. No installer, elevated launch, service, or scheduled task is required. The WebView2 runtime must already be available. Managed systems may restrict unsigned programs or local loopback access. Follow your organization's policy.

- **Overview** — Customize changes three favorite shortcuts, four widget positions and visibility, four palettes and four banner scenes. The quote card picks a random English or Arabic line at startup. Shuffle picks a different line. Settings backup includes this layout.
- **Meeting assistant** — Use Try sample or paste notes. Start each action line with TODO, Action, مهمة or [ ]. Add an optional @owner and an ISO date such as 2026-12-23. Review the proposed dates and names. Add selected tasks skips matching titles with the same due date. Save note stores the original draft separately. Drafts are temporary. Extraction uses offline rules.
- **QR & barcode** — Paste one value per line, up to 100. QR supports UTF-8. Code 128 supports printable ASCII. Save the first PNG or export the batch as an A4 PDF. Verify a printed sample with your scanner.
- **PDF editor** — Open an unlocked copy, choose a watermark, page numbers or a drawn signature and specify pages. A drawn signature is an image with no digital authentication. Check placement before sharing. Editing can invalidate existing digital signatures.
- **Settings → Recovery history** — Daily copies default to 15:45 local time. The app must be open or in the tray. Starting after the scheduled time creates that day's copy. Pocket Desk ITools retains the latest 14 copies, including a safety copy just before a restore. Local copies contain unencrypted workspace content including pins. Windows uses %LOCALAPPDATA%\WorkMate\Recovery. The browser uses IndexedDB. Keep a separate export for device loss or browser data removal. Automatic copies stay local. OneDrive only saves preferences on request.
- **Settings → Desktop notifications** — Opt in for task and focus reminders. Use Test notification. Windows notification settings can suppress alerts. X exits Pocket Desk ITools. Use the tray button to keep it running.

Run `python package_web.py` in this folder to rebuild the offline HTML. Standard library Python 3 is sufficient.

## Version 0.4

- **Language** — Use the toolbar to switch between English and Arabic. The calendar, labels and layout change with the language. Your own content stays unchanged. Native file dialogs use your system language. Some technical messages, shortcuts and example records are in English.
- **Calendar** — Pick a day before adding a task. Existing recurring tasks show on each matching day. Open the daily report for the selected date.
- **Productivity** — Review scheduled and completed tasks by week or month. Completion counts use the check-off date. The scheduled percentage describes tasks due in the selected period that are now checked off. Select a bar to open the report for that date. Export as CSV.
- **Writing assistant** — Quick polish uses local rules to tidy spacing, case and common English shorthand. For generative rewriting, grammar, summarization or translation, install Ollama separately and run an appropriate multilingual model on your PC. For example, if using qwen2.5:3b, first run `ollama pull qwen2.5:3b` in a terminal with Ollama installed, then keep Ollama running and enter the model name `qwen2.5:3b` in Pocket Desk ITools. The model download requires internet and additional storage. Use only an approved local model for workplace text. The Windows edition sends submitted drafts to the local Ollama API on 127.0.0.1 port 11434. Browser access can be blocked by local origin settings. Use the desktop edition in that case. No model or paid account is included. Review results before use.
- **Email templates** — Choose a follow-up, delivery receipt, IT incident or leave request, select English or Arabic, and complete the variable fields. Review and edit before copying. Changing a field regenerates the preview. Nothing is sent automatically.
- **Workbook review** — Choose one or two .xlsx files or paste Excel cells. Use headers in the first row. Up to 20 sheets, 5,000 data rows and 80 columns per sheet, and 10 MB per file. Use a shared, unique key heading to compare sheets even when columns are reordered. Save workbooks in Excel first, as formulas are not recalculated. Similarity uses overlapping pairs of characters, with a bounded comparison window and one candidate per entry. Check suggestions manually. The preview shows up to 200 findings. Excel export includes all findings.
- **Image toolbox** — Load a PNG, JPEG or WebP, choose width and format, adjust JPEG or WebP quality, rotate and save a copy. The preview estimates the new file size.
- **Document scanner** — Open a photo of a document, correct tilt manually up to 15 degrees, adjust contrast, trim borders and choose a color mode. Export an image-only A4 PDF or pass the processed image to OCR. This is a photo tool without a hardware scanner driver.
- Image, document and workbook contents remain in the current session unless you explicitly save, copy or export them. Back up existing work before upgrading.

## Version 0.3

- **PDF toolbox** accepts unlocked files up to 60 MB total. Merge in the displayed order. Extract pages using ranges such as 1-3,5 or save separate PDFs in a ZIP. Rotate selected pages clockwise. Compress renders each page as an image and removes text search, links, signatures and interactive fields. Keep the original. If the new file is larger, try a lower quality setting. Check the export before sharing any document.
- **Screenshot OCR** accepts a PNG, JPEG or WebP up to 15 MB and 16 megapixels. Press Win + Shift + S, select an area, then paste into Screenshot OCR. Choose English, Arabic or both. Read text and check quantities and spelling before copying the result, creating a note or opening the Excel toolkit. OCR does not reconstruct tables. Clear the image when finished.
- **Batch File Renamer** processes up to 500 selected files, 125 MB combined. Check the original and new names, then save a ZIP. The renamer adds sequential numbers while the organizer sorts by type, extension or modification month. Only selected files are included. No changes are made to the originals.
- **Sticky notes** open from the small floating-window icon on a note. The Windows panel stays above other windows and displays a read-only snapshot. Edit the original note and reopen its panel to refresh. The browser edition shows a movable panel inside the tab.
- **Mini Pocket Desk ITools** opens from the small window icon next to the timer. Use the always-on-top Windows toolbar to bring up search, tasks, OCR, clips or PDFs. Close the panel with X.
- **System tray** works through the tray button next to the timer. Click the Pocket Desk ITools icon in the Windows notification area to restore the main window. Check hidden icons if necessary. Closing the main window with X exits the program. Pause clipboard history before hiding Pocket Desk ITools if you want to stop collection.
- **OneDrive settings-only backup** uses the detected local sync folder under Pocket Desk ITools/preferences.json or the legacy WorkMate folder when an earlier preferences file exists. In Settings, save preference changes before clicking Save to OneDrive. Confirm the displayed destination, then verify synchronization in the OneDrive desktop client. Saving again replaces that settings file. On a second PC, use Restore from OneDrive after the client has synced. This is manual backup and restore. Pocket Desk ITools does not sign in or synchronize continuously.
- **Other cloud folders** are supported through Download settings and Import settings file. Move the resulting JSON into your preferred synced folder. Settings contain the display name, shift start and end, language, work days, dark mode and dashboard preferences. Full workspace backups include personal content and are separate.
- PDF, ZIP and settings downloads use the browser or WebView2 download destination. Task reports, Excel exports and full backup files use the original Pocket Desk ITools export folder in Windows.

## Previous tools

- Press Ctrl+K in Pocket Desk ITools to search for tasks, notes, tools, recent clips or saved shortcuts. Use the arrow keys and Enter. Escape closes the command bar. The Windows build also tries to register Ctrl+Alt+Space while running. If it is already assigned, bring Pocket Desk ITools forward manually and use Ctrl+K.
- Try `task Verify pickups`, `note Check toner`, `focus 15`, `hours 07:00 17:30`, `convert 3500g kg`, `calc 24 * 1.6` or `/delivery`. Calculations take two numbers and a single operator. Selecting a result copies it. Hours computes elapsed time only. Use Calculator for unpaid breaks and overtime.
- Clipboard keeps up to 30 recent text items per session plus saved pins. Pocket Desk ITools copy buttons add clips. Add text accepts pasted content. Get clipboard requests the current text. Windows can also sample changed text while Enable history is active. It starts off each time and can miss fast copies. Use Pause history before copying sensitive information. This is plain text only, up to 20,000 characters. Some Windows clipboard formats are skipped. Clear recent clears Pocket Desk ITools's unpinned history, leaving Windows clipboard contents alone. Pinned text persists in workspace data and backups. Do not store credentials.
- Use Clean & copy to trim spaces or To Excel to send a clip to the toolkit. Make shortcut starts a reusable template. Text expander accepts shortcuts such as /delivery, /follow, /it and /ar. Type a shortcut followed by Space in the message editor, note body or report comments. Tokens {name}, {date} and {time} fill automatically. To use in other apps, choose a shortcut in the command bar, press Enter, return to the target app and paste with Ctrl+V. Pocket Desk ITools does not intercept other apps' typing.
- The moon button switches themes. Start or pause a focus session in the toolbar and use the adjacent X to reset it. The timer is session-only and displays an in-app alert when it expires.

## Use the tools

- Create tasks from the overview or press Ctrl+Shift+K inside Pocket Desk ITools. Choose a priority, optional time and repeat schedule. In-app reminders need the window open and can be missed while minimized. The Upcoming view shows the next scheduled occurrence. The Overdue view covers unfinished one-off tasks. Repeating tasks reset on each scheduled day.
- Paste simple tab-separated Excel cells into Clean data. All columns must match after trimming spaces and ignoring case for a row to be removed. Cells with embedded tabs or line breaks are unsupported. Compare lists uses one item per line. Generate codes creates up to 10,000 identifiers. Review the results before copying or exporting. Format Excel destinations as Text to keep leading zeros. Formatting, formulas and workbook files are outside this version.
- Work hours subtracts unpaid breaks. Adjust ordinary paid hours separately. An earlier finish means the following day. Other tabs calculate weights, unit conversions, costs and percentage changes.
- Quick notes supports search, pinning and copying templates. Open Edit to read a long note in full.
- Reports use the date you marked an item complete and list pending work scheduled for the selected date. Type follow-up comments, then copy or export. Reports are calculated from current tasks. Edits and deletion can change earlier summaries. Export text copies for a permanent record.

## Data

The Windows edition saves tasks, notes, comments, pinned text, shortcuts and preferences as plain JSON under %LOCALAPPDATA%\WorkMate\workspace.json. Exports go to %USERPROFILE%\Pocket Desk ITools Exports. The browser edition uses local storage and browser downloads. These editions have separate storage. Use Settings to export a JSON backup before changing computers, moving browser files or clearing browser data. Restore replaces the current workspace after confirmation. Spreadsheet and calculator inputs are temporary. Avoid storing secrets or confidential records.

## Edit and build

Open this folder in VS Code. Edit daily.js for schedules and expenses, index.html for the core interface, plus.js for the v0.5 features, studio.js for the v0.4 modules, arabic.js for localization, tools.js for document tools and settings, and theme.css for the visual changes. For browser development, run python -m http.server 8143 --bind 127.0.0.1 in this folder and open http://127.0.0.1:8143/. Run python package_web.py from the same folder to rebuild the single-file browser edition. The browser lacks the Windows system tray, automatic Windows clipboard monitoring and global hotkey. Floating panels stay inside the tab. Windows clipboard and hotkey support is in desktop_windows.go. The desktop host in main.go supplies the native window, storage and export functions.

On Windows x64, install Go 1.24.4 or later. Close the running app and double-click build.cmd. The first build downloads modules pinned in go.mod and go.sum. The compiled program embeds the HTML, scripts, styles, bundled assets and notices, so rebuild after editing. The included .syso embeds the Windows icon and manifest. To regenerate after changing mark.ico or app.manifest, run the following in this directory.

    go run github.com/akavel/rsrc@v0.10.2 -manifest app.manifest -ico mark.ico -arch amd64

See Notices.txt for third-party licenses. The x64 Windows GUI executable was cross-compiled on Linux. The interface was exercised in Chromium, including data exports, restore, and a simulated native save callback. OneDrive save and restore were tested using a temporary folder. Windows launch, system tray, floating panels, clipboard access, hotkeys, WebView2 downloads and actual OneDrive sync were not tested on Windows 11.

The local writing connector is in writer.go. The test suite used a simulated AI response, not a live model. Launch on Windows 11 x64 still requires native verification.
