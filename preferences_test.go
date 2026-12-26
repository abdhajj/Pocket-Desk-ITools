package main

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestOneDrive(t *testing.T) {
	folder := t.TempDir()
	t.Setenv("OneDrive", folder)
	if preferences("path", "") != filepath.Join(folder, "Pocket Desk ITools") {
		t.Fatal("path")
	}
	if preferences("save", `{"name":"Pocket Desk ITools","start":"07:00","end":"16:00","dark":true,"notes":"private"}`) != "OK" {
		t.Fatal("save")
	}
	first := preferences("read", "")
	if strings.Contains(first, "private") || !strings.Contains(first, "Pocket Desk ITools") {
		t.Fatal("privacy")
	}
	if preferences("save", `{"name":"bad"}`) == "OK" || preferences("read", "") != first {
		t.Fatal("invalid data replaced backup")
	}
	os.RemoveAll(filepath.Join(folder, "Pocket Desk ITools"))
	if strings.HasPrefix(preferences("read", ""), "{") {
		t.Fatal("absent")
	}
}
