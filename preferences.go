package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"regexp"
	"strings"
)

type layoutPrefs struct {
	Palette string   `json:"palette"`
	Land    string   `json:"land"`
	Order   []string `json:"order"`
	Hidden  []string `json:"hidden"`
	Fav     []string `json:"fav"`
}
type prefs struct {
	Days  []int        `json:"days,omitempty"`
	Dash  *layoutPrefs `json:"dash,omitempty"`
	Name  string       `json:"name"`
	Start string       `json:"start"`
	End   string       `json:"end"`
	Dark  bool         `json:"dark"`
	Lang  string       `json:"lang,omitempty"`
}

func cloudRoot() string {
	for _, key := range []string{"OneDrive", "OneDriveConsumer", "OneDriveCommercial"} {
		path := os.Getenv(key)
		if stat, e := os.Stat(path); filepath.IsAbs(path) && e == nil && stat.IsDir() {
			if _, err := os.Stat(filepath.Join(path, "WorkMate", "preferences.json")); err == nil {
				return filepath.Join(path, "WorkMate")
			}
			return filepath.Join(path, "Pocket Desk ITools")
		}
	}
	return ""
}
func preferences(action, s string) string {
	root := cloudRoot()
	if action == "path" {
		return root
	}
	if root == "" {
		return "OneDrive folder unavailable"
	}
	path := filepath.Join(root, "preferences.json")
	if action == "read" {
		raw, e := os.ReadFile(path)
		if e != nil {
			return "No readable backup in this folder"
		}
		s = string(raw)
	} else if action != "save" {
		return "Unsupported action"
	}
	var p prefs
	ok := regexp.MustCompile("^([01][0-9]|2[0-3]):[0-5][0-9]$")
	if json.Unmarshal([]byte(s), &p) != nil || strings.TrimSpace(p.Name) == "" || !ok.MatchString(p.Start) || !ok.MatchString(p.End) || p.Start == p.End {
		return "Invalid settings file"
	}
	raw, _ := json.MarshalIndent(p, "", "  ")
	if action == "read" {
		return string(raw)
	}
	if os.MkdirAll(root, 0700) != nil || os.WriteFile(path+".tmp", raw, 0600) != nil || os.Rename(path+".tmp", path) != nil {
		return "Unable to write to OneDrive folder"
	}
	return "OK"
}
