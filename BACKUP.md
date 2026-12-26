# Pocket Desk ITools 1.0 · OneDrive and upgrade guide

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
