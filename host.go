package main

import (
	"embed"

	"fmt"
	web "github.com/jchv/go-webview2"
	"net"
	"net/http"

	"strings"
)

//go:embed assets/* tools.js theme.css studio.js arabic.js plus.js daily.js editions.js upgrade.js
var bundle embed.FS

// Only application assets are served. Private workspace data is injected in the desktop view.
func startUI(w web.WebView, html, root, token string) {
	ln, e := net.Listen("tcp4", "127.0.0.1:0")
	if e != nil {
		alert(e.Error())
		return
	}
	defer ln.Close()
	base := "/" + root + "/"
	addr := "http://" + ln.Addr().String() + base
	site := http.HandlerFunc(func(out http.ResponseWriter, r *http.Request) {
		if r.Host != ln.Addr().String() || !strings.HasPrefix(r.URL.Path, base) {
			http.NotFound(out, r)
			return
		}
		path := strings.TrimPrefix(r.URL.Path, base)
		if path == "write" {
			writeLocal(out, r, token)
			return
		}
		out.Header().Set("Referrer-Policy", "no-referrer")
		out.Header().Set("Cache-Control", "no-store")
		if path == "" {
			out.Header().Set("Content-Type", "text/html; charset=UTF-8")
			fmt.Fprint(out, page)
			return
		}
		if strings.HasSuffix(path, ".mjs") || strings.HasSuffix(path, ".js") {
			out.Header().Set("Content-Type", "text/javascript")
		}
		http.ServeFileFS(out, r, bundle, path)
	})
	go http.Serve(ln, site)
	w.Init("if(location.href==='" + addr + "'){" + html + "}")
	w.Navigate(addr)
	w.Run()
}
