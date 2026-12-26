package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

type fakeModel struct{ t *testing.T }

func (f fakeModel) RoundTrip(r *http.Request) (*http.Response, error) {
	if r.URL.String() != "http://127.0.0.1:11434/api/generate" {
		f.t.Fatal("wrong destination")
	}
	data, _ := io.ReadAll(r.Body)
	if !strings.Contains(string(data), `"stream":false`) || strings.Contains(string(data), "notes") {
		f.t.Fatal("unexpected fields")
	}
	return &http.Response{StatusCode: 200, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"response":"Draft"}`))}, nil
}
func TestLocalWriter(t *testing.T) {
	old := http.DefaultTransport
	defer func() { http.DefaultTransport = old }()
	http.DefaultTransport = fakeModel{t}
	for _, good := range []bool{false, true} {
		r := httptest.NewRequest("POST", "/write", strings.NewReader(`{"prompt":"Test","model":"test","stream":true,"notes":"private"}`))
		if good {
			r.Header.Set("X-PocketDesk", "test")
		}
		w := httptest.NewRecorder()
		writeLocal(w, r, "test")
		if good && (w.Code != 200 || !strings.Contains(w.Body.String(), "Draft")) || !good && w.Code != 403 {
			t.Fatal(w.Code)
		}
	}
}
