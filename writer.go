package main

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"time"
)

func writeLocal(out http.ResponseWriter, r *http.Request, token string) {
	if r.Method != "POST" || r.Header.Get("X-PocketDesk") != token {
		http.Error(out, "Forbidden", 403)
		return
	}
	var input struct {
		Model  string `json:"model"`
		Prompt string `json:"prompt"`
		Stream bool   `json:"stream"`
	}
	if json.NewDecoder(io.LimitReader(r.Body, 65000)).Decode(&input) != nil || len(input.Model) > 150 || input.Model == "" {
		http.Error(out, "Invalid model", 400)
		return
	}
	input.Stream = false
	body, _ := json.Marshal(input)
	client := http.Client{Timeout: 115 * time.Second, CheckRedirect: func(_ *http.Request, _ []*http.Request) error { return http.ErrUseLastResponse }}
	res, err := client.Post("http://127.0.0.1:11434/api/generate", "application/json", bytes.NewReader(body))
	if err != nil {
		http.Error(out, "Local AI unavailable", 503)
		return
	}
	defer res.Body.Close()
	out.Header().Set("Content-Type", "application/json")
	out.WriteHeader(res.StatusCode)
	io.Copy(out, io.LimitReader(res.Body, 1<<20))
}
