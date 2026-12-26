package server

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strconv"
	"testing"
)

func TestServeWeb(t *testing.T) {
	dir := writeClient(t, map[string]string{"index.html": "<title>Camp</title>", "assets/app.js": "run()", "icon.svg": "<svg/>"})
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

func TestServeCompressedAssets(t *testing.T) {
	dir := writeClient(t, map[string]string{"assets/app.js": "run()", "assets/app.js.gz": "compressed", "assets/font.woff2": "wOF2"})
	const javaScript = "text/javascript; charset=utf-8"
	for _, tt := range []struct {
		name, path                  string
		accepts                     []string
		body, encoding, contentType string
	}{
		{"browser", "/assets/app.js", []string{"gzip, deflate, br, zstd"}, "compressed", "gzip", javaScript},
		{"upper case with a weight", "/assets/app.js", []string{"br;q=1.0, GZIP; q=0.5"}, "compressed", "gzip", javaScript},
		{"no encoding", "/assets/app.js", []string{""}, "run()", "", javaScript},
		{"another encoding", "/assets/app.js", []string{"br, x-gzip-like"}, "run()", "", javaScript},
		{"gzip refused", "/assets/app.js", []string{"gzip;q=0, br"}, "run()", "", javaScript},
		{"gzip refused with decimals", "/assets/app.js", []string{"gzip; q=0.000"}, "run()", "", javaScript},
		{"without a compressed copy", "/assets/font.woff2", []string{"gzip"}, "wOF2", "", "font/woff2"},
		{"two headers", "/assets/app.js", []string{"br", "gzip"}, "compressed", "gzip", javaScript},
	} {
		t.Run(tt.name, func(t *testing.T) {
			request := httptest.NewRequestWithContext(t.Context(), http.MethodGet, tt.path, nil)
			request.Header["Accept-Encoding"] = tt.accepts
			response := httptest.NewRecorder()
			webHandler(dir).ServeHTTP(response, request)
			if response.Code != http.StatusOK || response.Body.String() != tt.body {
				t.Errorf("response = %d %q, want %d %q", response.Code, response.Body, http.StatusOK, tt.body)
			}
			for name, want := range map[string]string{
				"Content-Encoding": tt.encoding,
				"Content-Type":     tt.contentType,
				"Content-Length":   strconv.Itoa(len(tt.body)),
				"Vary":             "Accept-Encoding",
				"Cache-Control":    "public, max-age=31536000, immutable",
			} {
				if got := response.Header().Get(name); got != want {
					t.Errorf("%s = %q, want %q", name, got, want)
				}
			}
		})
	}
}

// writeClient returns a new folder with files, which holds the text of each by its
// path.
func writeClient(t *testing.T, files map[string]string) string {
	t.Helper()
	dir := t.TempDir()
	for name, text := range files {
		path := filepath.Join(dir, name)
		if err := os.MkdirAll(filepath.Dir(path), 0o750); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(text), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	return dir
}

func TestServeWebBeforeBuild(t *testing.T) {
	if response := send(t, webHandler(t.TempDir()), http.MethodGet, "/", nil); response.Code != http.StatusServiceUnavailable {
		t.Errorf("status = %d, want %d", response.Code, http.StatusServiceUnavailable)
	}
}
