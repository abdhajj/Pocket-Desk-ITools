package main

import (
	web "github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
	"runtime"
	"unsafe"
)

var user = windows.NewLazySystemDLL("user32.dll")
var kernel = windows.NewLazySystemDLL("kernel32.dll")

// One explicit global shortcut. No keyboard hook or simulated keystrokes.
func registerPalette(w web.WebView) bool {
	ready := make(chan bool)
	hwnd := uintptr(w.Window())
	go func() {
		runtime.LockOSThread()
		defer runtime.UnlockOSThread()
		ok, _, _ := user.NewProc("RegisterHotKey").Call(0, 1, 0x4003, 0x20)
		ready <- ok != 0
		if ok == 0 {
			return
		}
		defer user.NewProc("UnregisterHotKey").Call(0, 1)
		var m struct {
			Window  uintptr
			Message uint32
			W, L    uintptr
			Time    uint32
			X, Y    int32
			Private uint32
		}
		for {
			r, _, _ := user.NewProc("GetMessageW").Call(uintptr(unsafe.Pointer(&m)), 0, 0, 0)
			if int32(r) <= 0 {
				return
			}
			if m.Message == 0x312 && m.W == 1 {
				if win("IsWindowVisible", hwnd) == 0 {
					win("PostMessageW", hwnd, 0x8055, 0, 0)
				} else if minimized, _, _ := user.NewProc("IsIconic").Call(hwnd); minimized != 0 {
					user.NewProc("ShowWindowAsync").Call(hwnd, 9)
				}
				user.NewProc("SetForegroundWindow").Call(hwnd)
				w.Dispatch(func() { w.Eval("window.openPalette && window.openPalette()") })
			}
		}
	}()
	return <-ready
}

// Read plain text on request. Only a changed sequence is read in session history mode.
func bindClipboard(w web.WebView, token string) {
	var last uintptr
	seq := user.NewProc("GetClipboardSequenceNumber")
	has := user.NewProc("IsClipboardFormatAvailable")
	var exclusions []uintptr
	for _, name := range []string{"ExcludeClipboardContentFromMonitorProcessing", "CanIncludeInClipboardHistory"} {
		id, _, _ := user.NewProc("RegisterClipboardFormatW").Call(uintptr(unsafe.Pointer(windows.StringToUTF16Ptr(name))))
		if id != 0 {
			exclusions = append(exclusions, id)
		}
	}
	w.Bind("readWorkClip", func(key, mode string) string {
		if key != token {
			return ""
		}
		n, _, _ := seq.Call()
		if mode == "begin" {
			last = n
			return ""
		}
		if mode == "change" && last == n {
			return ""
		}
		r, _, _ := user.NewProc("OpenClipboard").Call(0)
		if r == 0 {
			return ""
		}
		defer user.NewProc("CloseClipboard").Call()
		last = n
		for _, id := range exclusions {
			if yes, _, _ := has.Call(id); yes != 0 {
				return ""
			}
		}
		if ok, _, _ := has.Call(13); ok == 0 {
			return ""
		}
		handle, _, _ := user.NewProc("GetClipboardData").Call(13)
		if handle == 0 {
			return ""
		}
		size, _, _ := kernel.NewProc("GlobalSize").Call(handle)
		if size < 2 || size > 50000 {
			return ""
		}
		p, _, _ := kernel.NewProc("GlobalLock").Call(handle)
		if p == 0 {
			return ""
		}
		defer kernel.NewProc("GlobalUnlock").Call(handle)
		return windows.UTF16ToString(unsafe.Slice((*uint16)(unsafe.Pointer(p)), int(size/2)))
	})
}
