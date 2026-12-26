package server

import (
	"cmp"
	"mime"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strconv"
	"strings"
)

// compressedSuffix ends the name of the copy that the build compresses with gzip
// and puts beside a file.
const compressedSuffix = ".gz"

// webHandler delivers the built client in dir. Every address that is not a file
// belongs to a page of the client.
func webHandler(dir string) http.Handler {
	files := http.FileServer(http.Dir(dir))
	index := filepath.Join(dir, "index.html")
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "same-origin")
		if _, ok := readFileSize(dir, r.URL.Path); ok {
			// The name of a built file changes with its content.
			if strings.HasPrefix(r.URL.Path, "/assets/") {
				w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
				w.Header().Set("Vary", "Accept-Encoding")
				if size, ok := readFileSize(dir, r.URL.Path+compressedSuffix); ok && acceptsGzip(r) {
					w.Header().Set("Content-Encoding", "gzip")
					// The file server leaves the length out of an encoded response.
					w.Header().Set("Content-Length", strconv.FormatInt(size, 10))
					w.Header().Set("Content-Type", mime.TypeByExtension(path.Ext(r.URL.Path)))
					r = r.Clone(r.Context())
					r.URL.Path += compressedSuffix
				}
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

// acceptsGzip reports whether the sender of r names gzip among the encodings that
// it can read.
func acceptsGzip(r *http.Request) bool {
	accepted := strings.Join(r.Header.Values("Accept-Encoding"), ",")
	for entry := range strings.SplitSeq(accepted, ",") {
		encoding, parameters, err := mime.ParseMediaType(entry)
		if err != nil || encoding != "gzip" {
			continue
		}
		weight, err := strconv.ParseFloat(cmp.Or(parameters["q"], "1"), 64)
		return err == nil && weight > 0
	}
	return false
}

// readFileSize returns the size of the file name in dir. ok is false when there is no
// such file in dir, as for a folder.
func readFileSize(dir, name string) (size int64, ok bool) {
	file, err := http.Dir(dir).Open(name)
	if err != nil {
		return 0, false
	}
	// The file was not written to, so nothing can get lost.
	defer func() { _ = file.Close() }()
	info, err := file.Stat()
	if err != nil || info.IsDir() {
		return 0, false
	}
	return info.Size(), true
}
