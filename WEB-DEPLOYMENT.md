# Pocket Desk ITools Web 1.0 — private deployment guide

The hosted web edition is an optional progressive web app (PWA). For a single portable file, open PocketDesk-Browser-v1.0.html in an approved browser. That file works offline and never registers a service worker.

## Local evaluation on an authorized development machine

From the source folder with Python 3.9 or later, run these commands.

```sh
python package_web.py
python -m http.server 8143 --bind 127.0.0.1 --directory dist
```

Open [the local test site](http://127.0.0.1:8143/). Use fictional data. Check Settings for **Offline ready**. Reload with the network disconnected. The service worker caches the application, manifest and two icons. The HTML includes recognition data, document libraries, styles and scripts. A user can run the site in a normal tab. The install option depends on the browser, device and organization.

## Approved internal deployment

1. Have your IT administrator review the source and the data handling notes. Choose a dedicated HTTPS origin. Hosting other scripts on the same origin would allow them to access the same local storage.
2. Extract only the five files in PocketDesk-Web-v1.0.zip to one directory. Serve index.html as the default document. Keep the trailing slash for a subdirectory deployment. Do not expose the source folder, workspace exports or recovery files.
3. Serve sw.js as JavaScript and manifest.webmanifest as application/manifest+json. Allow revalidation of sw.js and index.html. Avoid redirects on the cached files. Do not transform the generated scripts or HTML. The application uses inline scripts, embedded data URLs, Blob workers and WebAssembly. If the organization's security policy disallows these, request a compatibility review.
4. Test both the normal and offline states using a supported browser. After the first successful load, look for **Offline ready** in Settings. Use **Install web app** when the browser offers it, or its own installation menu if available. No installation is necessary.
5. To update, generate the complete new package and deploy the five files together. The worker checks the HTML build marker. An update waits until the old windows close. Reopen and verify the new version under Settings. Keep a full backup before updating or clearing site data.

## Data and limitations

Application data lives in local storage and IndexedDB for the browser profile and origin. Another device, browser profile or host has a separate workspace. A browser may evict the offline cache. Keep a private JSON export to recover personal records. Closing a tab, signing out of a hosting portal or removing an app icon may leave local data on the computer. Offline access can continue after the host becomes unreachable. Assess this before using shared devices or sensitive data.

The web edition has no workspace server. Optional sync requires a user-selected shared folder in a supported browser. The optional writing model uses a separate local Ollama service, subject to browser permissions. Camera, clipboard and notification permissions depend on the browser and policy. Reminders and recovery require a running app. Use the separate Android plan for proposed future work.
