package server

import (
	"net/http"
	"os"
	"path/filepath"
	"testing"
)

func TestServeWeb(t *testing.T) {
	dir := t.TempDir()
	for name, text := range map[string]string{"index.html": "<title>Camp</title>", "assets/app.js": "run()", "icon.svg": "<svg/>"} {
		path := filepath.Join(dir, name)
		if err := os.MkdirAll(filepath.Dir(path), 0o750); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(text), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	for _, tt := range []struct {
		path   string
		status int
		body   string
		cache  string
	}{
		{"/", http.StatusOK, "<title>Camp</title>", "no-cache"},
		{"/lessons/hotel/activities/draw", http.StatusOK, "<title>Camp</title>", "no-cache"},
		{"/assets/app.js", http.StatusOK, "run()", "public, max-age=31536000, immutable"},
		{"/icon.svg", http.StatusOK, "<svg/>", ""},
		{"/assets/gone.js", http.StatusNotFound, "404 page not found\n", ""},
		{"/assets/", http.StatusNotFound, "404 page not found\n", ""},
	} {
		t.Run(tt.path, func(t *testing.T) {
			response := send(t, webHandler(dir), http.MethodGet, tt.path, nil)
			if response.Code != tt.status || response.Body.String() != tt.body {
				t.Errorf("response = %d %q, want %d %q", response.Code, response.Body, tt.status, tt.body)
			}
			if got := response.Header().Get("Cache-Control"); got != tt.cache {
				t.Errorf("Cache-Control = %q, want %q", got, tt.cache)
			}
			if got := response.Header().Get("X-Content-Type-Options"); got != "nosniff" {
				t.Errorf("X-Content-Type-Options = %q, want nosniff", got)
			}
			if got := response.Header().Get("Referrer-Policy"); got != "same-origin" {
				t.Errorf("Referrer-Policy = %q, want same-origin", got)
			}
		})
	}
}

func TestServeWebBeforeBuild(t *testing.T) {
	if response := send(t, webHandler(t.TempDir()), http.MethodGet, "/", nil); response.Code != http.StatusServiceUnavailable {
		t.Errorf("status = %d, want %d", response.Code, http.StatusServiceUnavailable)
	}
}
