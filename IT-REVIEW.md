# Pocket Desk ITools 1.0 · IT review

Purpose — A personal productivity prototype for tasks, expenses, local documents and office workflows. The Windows executable is unsigned. The Windows executable may be blocked by the organization's Defender ASR policy. Please review before any workplace use. No policy change is bundled or required by the program.

## Desktop

- Windows 11 x64 target, Go desktop host with Microsoft Edge WebView2. Manifest requests asInvoker with uiAccess disabled. No installer, scheduled task, background service or auto-start entry.
- Starts a temporary loopback HTTP listener on 127.0.0.1 for the embedded interface. Uses a native window, optional clipboard history, a global shortcut, tray icon, Windows notifications and a Snipping Tool launch action.
- Stores plain JSON under %LOCALAPPDATA%\WorkMate. Exports also use the user's Pocket Desk ITools Exports or download directory. Optional manual preference backup uses a detected OneDrive sync folder. Full workspace backups include notes, pinned text and expenses.
- AI editing and translation are optional. When requested, the submitted draft and editing instructions go to Ollama on 127.0.0.1 port 11434. OCR and document processing use bundled assets.

## Web and standalone HTML

- The standalone file runs locally. The optional hosted version retrieves static assets from an approved origin and registers a scoped service worker for offline use. Host access logs may record normal web requests.
- The browser editions use local storage and IndexedDB. There is no remote workspace backend. Clipboard access and notifications depend on permissions. Account for local data retention and browser cache eviction before approving use.
- Desktop and web workspaces are separate. Manual transfer is through plain JSON. Treat exports as confidential.

## Android

The APK has a private test signature. Its Java WebView host loads the bundled interface through an intercepted local address and requests no internet or shared storage permission. Users choose documents through Android system pickers. The app creates temporary export files under its cache directory. Full workspace files contain plain text records, including financial information. Merge records applies only the selected incoming tasks, notes and wallet rows. The app can retain access to a user-selected document tree.

## Backup and sync

Review [folder access and data scope](BACKUP.md). Dated copies and per-device record feeds are plain JSON. Sync is optional, includes deletions, and requires a trusted directory. The client or document provider manages cloud uploads. Device configuration includes a salted PIN verifier and per-record sync metadata. The PIN only obscures the main UI.

## Verification

Compare the approved release files to SHA256SUMS.txt. A hash identifies the exact file and does not establish publisher trust. Review source and bundled dependencies, run the standard-user Windows checks in an approved test environment, and test with fictional data. Do not disable existing controls. Organizational Defender ASR rules may block this executable based on prevalence, age or trust.
