package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"regexp"
	"sort"
)

var validSnapshot = regexp.MustCompile("^[0-9]{13}-(daily|manual|restore)$")

func snapshots(folder, op, id, data string) string {
	if os.MkdirAll(folder, 0700) != nil {
		return "error"
	}
	list := func() []string {
		files, _ := os.ReadDir(folder)
		ids := []string{}
		for _, f := range files {
			name := f.Name()
			if f.Type().IsRegular() && len(name) > 5 && name[len(name)-5:] == ".json" && validSnapshot.MatchString(name[:len(name)-5]) {
				ids = append(ids, name[:len(name)-5])
			}
		}
		sort.Sort(sort.Reverse(sort.StringSlice(ids)))
		return ids
	}
	if op == "list" {
		out, _ := json.Marshal(list())
		return string(out)
	}
	if !validSnapshot.MatchString(id) {
		return "error"
	}
	path := filepath.Join(folder, id+".json")
	switch op {
	case "read":
		raw, err := os.ReadFile(path)
		if err == nil && json.Valid(raw) {
			return string(raw)
		}
	case "delete":
		if os.Remove(path) == nil {
			return "ok"
		}
	case "save":
		if !json.Valid([]byte(data)) || os.WriteFile(path+".tmp", []byte(data), 0600) != nil || os.Rename(path+".tmp", path) != nil {
			return "error"
		}
		for i, name := range list() {
			if i >= 14 {
				os.Remove(filepath.Join(folder, name+".json"))
			}
		}
		return "ok"
	}
	return "error"
}
