package main

import (
	"encoding/json"
	"fmt"
	"testing"
)

func TestRecovery(t *testing.T) {
	dir := t.TempDir()
	for j := 0; j < 18; j++ {
		if snapshots(dir, "save", fmt.Sprintf("17970000000%02d-daily", j), `{"version":5}`) != "ok" {
			t.Fatal(j)
		}
	}
	var ids []string
	json.Unmarshal([]byte(snapshots(dir, "list", "", "")), &ids)
	if len(ids) != 14 || ids[0] != "1797000000017-daily" || snapshots(dir, "read", ids[0], "") != `{"version":5}` {
		t.Fatal(ids)
	}
	if snapshots(dir, "delete", "../file", "") != "error" || snapshots(dir, "delete", ids[1], "") != "ok" {
		t.Fatal("delete")
	}
}
