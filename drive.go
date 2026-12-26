package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
)

var driveName = regexp.MustCompile("^(Backup-[0-9]{13}-[a-z0-9]{8,48}|Sync-[a-z0-9]{8,48})[.]json$")

func driveIO(dir, op, name, body string) string {
	if dir == "" {
		return "error"
	}
	if op == "path" {
		return dir
	}
	if os.MkdirAll(dir, 0700) != nil {
		return "error"
	}
	if op == "list" {
		files, err := os.ReadDir(dir)
		if err != nil {
			return "error"
		}
		out := []string{}
		for _, f := range files {
			if f.Type().IsRegular() && driveName.MatchString(f.Name()) {
				out = append(out, f.Name())
			}
		}
		sort.Sort(sort.Reverse(sort.StringSlice(out)))
		b, _ := json.Marshal(out)
		return string(b)
	}
	if !driveName.MatchString(name) {
		return "error"
	}
	path := filepath.Join(dir, name)
	if op == "read" {
		f, e := os.Lstat(path)
		if e != nil || !f.Mode().IsRegular() || f.Size() > 32<<20 {
			return "error"
		}
		b, e := os.ReadFile(path)
		if e == nil && json.Valid(b) {
			return string(b)
		}
	}
	if op == "write" && len(body) <= 32<<20 && json.Valid([]byte(body)) {
		if strings.HasPrefix(name, "Backup-") {
			if _, e := os.Stat(path); !os.IsNotExist(e) {
				return "error"
			}
		}
		tmp, e := os.CreateTemp(dir, ".pdi-*")
		if e != nil {
			return "error"
		}
		defer os.Remove(tmp.Name())
		_, e = tmp.WriteString(body)
		if tmp.Close() == nil && e == nil && os.Rename(tmp.Name(), path) == nil {
			return "ok"
		}
	}
	return "error"
}
func driveFolder() string {
	if root := cloudRoot(); root != "" {
		return filepath.Join(filepath.Dir(root), "Pocket Desk ITools", "Vault")
	}
	return ""
}
