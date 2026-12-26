package main

import (
	"strings"
	"testing"
)

func TestDrive(t *testing.T) {
	t.Setenv("OneDrive", t.TempDir())
	dir := driveFolder()
	a := "Backup-1790000000000-device0001.json"
	if driveIO(dir, "write", a, "{}") != "ok" || driveIO(dir, "write", a, "{}") != "error" || driveIO(dir, "read", a, "") != "{}" {
		t.Fatal("snapshot")
	}
	for _, id := range []string{"device0001", "device0002"} {
		if driveIO(dir, "write", "Sync-"+id+".json", "{}") != "ok" {
			t.Fatal(id)
		}
	}
	if strings.Count(driveIO(dir, "list", "", ""), ".json") != 3 || driveIO(dir, "read", "../"+a, "") != "error" {
		t.Fatal("listing")
	}
}
