package main

import (
	"crypto/rand"
	_ "embed"
	"encoding/json"
	"fmt"
	web "github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
	"os"
	"path/filepath"
	"runtime"

	"time"
)

//go:embed index.html
var page string

//go:embed Notices.txt
var notices string

func main() {
	runtime.LockOSThread()
	mutex, err := windows.CreateMutex(nil, false, windows.StringToUTF16Ptr("Local\\WorkMateDaily01"))
	if err != nil {
		alert("Pocket Desk ITools may already be running. Check your taskbar.")
		return
	}
	defer windows.CloseHandle(mutex)
	base, err := os.UserCacheDir()
	if err != nil {
		alert(err.Error())
		return
	}
	dir := filepath.Join(base, "WorkMate")
	if os.MkdirAll(dir, 0700) != nil {
		alert("Cannot open Pocket Desk ITools data folder.")
		return
	}
	file := filepath.Join(dir, "workspace.json")
	data, e := os.ReadFile(file)
	if os.IsNotExist(e) {
		data = []byte("null")
	} else if e != nil || !json.Valid(data) {
		alert("Unable to load " + file + ". Check your backup.")
		return
	}
	metrics := windows.NewLazySystemDLL("user32.dll").NewProc("GetSystemMetrics")
	sw, _, _ := metrics.Call(0)
	sh, _, _ := metrics.Call(1)
	w := web.NewWithOptions(web.WebViewOptions{AutoFocus: true, DataPath: filepath.Join(dir, "WebView"), WindowOptions: web.WindowOptions{Title: "Pocket Desk ITools 1.0  •  Personal workspace", Width: min(1300, uint(sw)*94/100), Height: min(910, uint(sh)*89/100), Center: true, IconId: 2}})
	if w == nil {
		alert("Microsoft Edge WebView2 Runtime is required.")
		return
	}
	defer w.Destroy()
	var secret [16]byte
	if _, err = rand.Read(secret[:]); err != nil {
		return
	}
	token := fmt.Sprintf("%x", secret)
	w.Bind("writeWorkspace", func(key, kind, s string) string {
		if key != token {
			return "Access denied"
		}
		if kind == "state" {
			if !json.Valid([]byte(s)) {
				return "Data invalid"
			}
			if os.WriteFile(file+".tmp", []byte(s), 0600) != nil || os.Rename(file+".tmp", file) != nil {
				return "Could not save changes"
			}
			return ""
		}
		ext := map[string]string{"Report": "txt", "Table": "csv", "Backup": "json"}[kind]
		if ext == "" {
			return "Unknown format"
		}
		home, err := os.UserHomeDir()
		if err != nil {
			return err.Error()
		}
		folder := filepath.Join(home, "Pocket Desk ITools Exports")
		path := filepath.Join(folder, kind+"-"+time.Now().Format("20060102-150405.000")+"."+ext)
		if os.MkdirAll(folder, 0700) != nil || os.WriteFile(path, []byte(s), 0600) != nil {
			return "Export failed"
		}
		return path
	})
	w.Bind("recoveryStore", func(k, op, id, data string) string {
		if k != token {
			return "error"
		}
		return snapshots(filepath.Join(dir, "Recovery"), op, id, data)
	})
	bindClipboard(w, token)
	hotkey := registerPalette(w)
	initial, _ := json.Marshal(string(data))
	noticeJSON, _ := json.Marshal(notices)
	initScript := "window.notices=" + string(noticeJSON) + ";window.hasHotkey=" + fmt.Sprint(hotkey) + ";window.bridgeKey='" + token + "';window.initial=" + string(initial) + ";"
	w.Bind("syncPreferences", func(k, action, data string) string {
		if k != token {
			return ""
		}
		return preferences(action, data)
	})
	localFile := filepath.Join(dir, "device.json")
	local, _ := os.ReadFile(localFile)
	if json.Valid(local) {
		quoted, _ := json.Marshal(string(local))
		initScript += "window.deviceSettings=" + string(quoted) + ";"
	}
	w.Bind("localConfig", func(k, body string) bool {
		if k != token || !json.Valid([]byte(body)) {
			return false
		}
		return os.WriteFile(localFile+".tmp", []byte(body), 0600) == nil && os.Rename(localFile+".tmp", localFile) == nil
	})
	w.Bind("driveStore", func(k, op, name, body string) string {
		if k != token {
			return "error"
		}
		return driveIO(driveFolder(), op, name, body)
	})
	setupDesktop(w, token)
	startUI(w, initScript, token[:16], token)
}
func alert(s string) {
	windows.MessageBox(0, windows.StringToUTF16Ptr(s), windows.StringToUTF16Ptr("Pocket Desk ITools"), 0)
}
