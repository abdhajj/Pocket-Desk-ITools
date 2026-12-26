package main

import (
	web "github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
	"unsafe"
)

func wide(s string) *uint16                    { p, _ := windows.UTF16PtrFromString(s); return p }
func win(name string, args ...uintptr) uintptr { v, _, _ := user.NewProc(name).Call(args...); return v }
func ptr(p *uint16) uintptr                    { return uintptr(unsafe.Pointer(p)) }

type trayData struct {
	Size               uint32
	Window             uintptr
	ID, Flags, Message uint32
	Icon               uintptr
	Tip                [128]uint16
	State, Mask        uint32
	Info               [256]uint16
	Timeout            uint32
	Title              [64]uint16
	InfoFlags          uint32
	GUID               [16]byte
	Balloon            uintptr
}

func setupDesktop(w web.WebView, key string) {
	h := uintptr(w.Window())
	inst, _, _ := kernel.NewProc("GetModuleHandleW").Call(0)
	notify := windows.NewLazySystemDLL("shell32.dll").NewProc("Shell_NotifyIconW")
	const tray = 0x8054
	icon := win("LoadImageW", inst, 2, 1, 0, 0, 0x8040)
	if icon == 0 {
		icon = win("LoadIconW", 0, 32512)
	}
	n := trayData{Window: h, ID: 1, Flags: 7, Message: tray, Icon: icon}
	n.Size = uint32(unsafe.Sizeof(n))
	copy(n.Tip[:], append([]uint16{}, windows.StringToUTF16("Pocket Desk ITools • Click to open")...))
	send := func(action uintptr) bool {
		ok, _, _ := notify.Call(action, uintptr(unsafe.Pointer(&n)))
		return ok != 0
	}
	restore := func() {
		if win("IsIconic", h) != 0 {
			win("ShowWindow", h, 9)
		} else {
			win("ShowWindow", h, 5)
		}
		win("SetForegroundWindow", h)
		send(2)
	}
	// Subclass only Pocket Desk ITools windows. The X button still exits normally.
	idx := ^uintptr(3)
	var prior, mini uintptr
	menus := map[uintptr]uintptr{}
	edits := map[uintptr]uintptr{}
	className := wide("PocketDeskFloatingPanel03")
	type wndClass struct {
		Size, Style                        uint32
		Proc                               uintptr
		ClassExtra, WindowExtra            int32
		Instance, Icon, Cursor, Background uintptr
		Menu, Name                         *uint16
		SmallIcon                          uintptr
	}
	class := wndClass{Proc: user.NewProc("DefWindowProcW").Addr(), Instance: inst, Name: className, Icon: icon, Cursor: win("LoadCursorW", 0, 32512), Background: 16}
	class.Size = uint32(unsafe.Sizeof(class))
	win("RegisterClassExW", uintptr(unsafe.Pointer(&class)))
	var panelProc uintptr
	panelProc = windows.NewCallback(func(hwnd, msg, wp, lp uintptr) uintptr {
		prev := menus[hwnd]
		switch msg {
		case 5:
			if edit := edits[hwnd]; edit != 0 {
				win("MoveWindow", edit, 0, 0, lp&65535, (lp>>16)&65535, 1)
			}
		case 0x111:
			if hwnd == mini {
				commands := []string{"openPalette()", "editTask()", "go('capture')", "go('clipsPage')", "go('docs')"}
				id := int(wp&65535) - 1
				if id >= 0 && id < len(commands) {
					restore()
					w.Dispatch(func() { w.Eval("if(!document.querySelector('dialog[open]')){" + commands[id] + "}") })
					return 0
				}
			}
		case 0x82:
			if hwnd == mini {
				mini = 0
			}
			delete(menus, hwnd)
			delete(edits, hwnd)
		}
		return win("CallWindowProcW", prev, hwnd, msg, wp, lp)
	})
	panel := func(title, body string, bar bool) string {
		arabicBar := title == "ar"
		if bar && mini != 0 {
			win("ShowWindow", mini, 9)
			win("SetForegroundWindow", mini)
			return ""
		}
		style, width, height := uintptr(0xcc0000), uintptr(350), uintptr(235)
		if bar {
			style = 0xc80000
			width = 410
			height = 92
			title = "Mini Pocket Desk ITools"
		}
		offset := uintptr(22 * len(menus) % 250)
		hwnd := win("CreateWindowExW", 0x88, ptr(className), ptr(wide(title)), style, 75+offset, 80+offset, width, height, 0, 0, inst, 0)
		if hwnd == 0 {
			return "Could not open the floating window"
		}
		prev := win("SetWindowLongPtrW", hwnd, idx, panelProc)
		if prev == 0 {
			win("DestroyWindow", hwnd)
			return "Could not prepare the panel"
		}
		menus[hwnd] = prev
		font, _, _ := windows.NewLazySystemDLL("gdi32.dll").NewProc("GetStockObject").Call(17)
		child := func(class, text string, flags, x, y, ww, hh, id uintptr) uintptr {
			a := win("CreateWindowExW", 0, ptr(wide(class)), ptr(wide(text)), flags|0x50000000, x, y, ww, hh, hwnd, id, inst, 0)
			win("SendMessageW", a, 0x30, font, 1)
			return a
		}
		if bar {
			mini = hwnd
			labels := []string{"Search", "+ Task", "OCR", "Clips", "PDF"}
			if arabicBar {
				labels = []string{"بحث", "مهمة +", "استخراج", "الحافظة", "PDF"}
			}
			for i, t := range labels {
				child("BUTTON", t, 0, 5+uintptr(i)*78, 6, 75, 36, uintptr(i+1))
			}
		} else {
			edits[hwnd] = child("EDIT", body, 0x200000|0x804, 0, 0, 335, 192, 44)
			win("SendMessageW", edits[hwnd], 0xd3, 3, 0x000c000c)
		}
		win("ShowWindow", hwnd, 5)
		win("UpdateWindow", hwnd)
		return ""
	}
	proc := windows.NewCallback(func(hwnd, msg, wp, lp uintptr) uintptr {
		if msg == tray && (lp == 0x202 || lp == 0x205 || lp == 0x405) {
			restore()
			return 0
		}
		if msg == tray+1 {
			restore()
			return 0
		}
		if msg == 2 {
			send(2)
		}
		return win("CallWindowProcW", prior, hwnd, msg, wp, lp)
	})
	prior = win("SetWindowLongPtrW", h, idx, proc)
	w.Bind("desktopTool", func(k, mode, title, body string) string {
		if k != key {
			return "Unavailable"
		}
		switch mode {
		case "snip":
			result, _, _ := windows.NewLazySystemDLL("shell32.dll").NewProc("ShellExecuteW").Call(h, 0, ptr(wide("ms-screenclip:")), 0, 0, 1)
			if result <= 32 {
				return "Unavailable"
			}
		case "notify":
			if prior == 0 || (!send(0) && !send(1)) {
				return "No tray icon"
			}
			n.Flags = 16
			n.InfoFlags = 1
			n.Info = [256]uint16{}
			n.Title = [64]uint16{}
			copy(n.Info[:255], windows.StringToUTF16(body))
			copy(n.Title[:63], windows.StringToUTF16(title))
			ok := send(1)
			n.Flags = 7
			if !ok {
				return "Notifications unavailable"
			}
		case "tray":
			if prior == 0 || (!send(0) && !send(1)) {
				return "Could not add the tray icon"
			}
			win("ShowWindow", h, 0)
		case "mini", "sticky":
			return panel(title, body, mode == "mini")
		}
		return ""
	})
}
