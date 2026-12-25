package server

import (
	"net/http"
	"os"
	"path/filepath"
	"strings"
)

// webHandler delivers the built client in dir. Every address that is not a file
// belongs to a page of the client.
func webHandler(dir string) http.Handler {
	files := http.FileServer(http.Dir(dir))
	index := filepath.Join(dir, "index.html")
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "same-origin")
		if isFile(dir, r.URL.Path) {
			// The name of a built file changes with its content.
			if strings.HasPrefix(r.URL.Path, "/assets/") {
				w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
			}
			files.ServeHTTP(w, r)
			return
		}
		if strings.HasPrefix(r.URL.Path, "/assets/") {
			http.NotFound(w, r)
			return
		}
		page, err := os.ReadFile(index)
		if err != nil {
			http.Error(w, "The web app is not built. Run npm run build.", http.StatusServiceUnavailable)
			return
		}
		w.Header().Set("Cache-Control", "no-cache")
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		// It fails only when the browser is gone.
		_, _ = w.Write(page)
	})
}

// isFile reports whether path is a file in dir and not outside of it.
func isFile(dir, path string) bool {
	file, err := http.Dir(dir).Open(path)
	if err != nil {
		return false
	}
	// The file was not written to, so nothing can get lost.
	defer func() { _ = file.Close() }()
	info, err := file.Stat()
	return err == nil && !info.IsDir()
}
