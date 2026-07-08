package dogs

import (
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// NewRouter builds the full HTTP handler: the /api routes plus, when clientDir
// points at a built React app, static file serving with SPA fallback — all from
// one origin, exactly like the Node backend.
func NewRouter(h *Handler, clientDir string) http.Handler {
	mux := http.NewServeMux()
	h.Routes(mux)

	if clientDir != "" {
		if info, err := os.Stat(clientDir); err == nil && info.IsDir() {
			mux.HandleFunc("GET /", spaHandler(clientDir))
		}
	}

	return withMiddleware(mux)
}

// spaHandler serves a real file if it exists, otherwise falls back to index.html
// so client-side routing works. Unknown /api paths still return a JSON 404.
func spaHandler(clientDir string) http.HandlerFunc {
	fileServer := http.FileServer(http.Dir(clientDir))
	return func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/api") {
			writeError(w, &APIError{Status: 404, Message: "Route not found: " + r.Method + " " + r.URL.Path})
			return
		}
		clean := filepath.Join(clientDir, filepath.Clean(r.URL.Path))
		if info, err := os.Stat(clean); err == nil && !info.IsDir() {
			fileServer.ServeHTTP(w, r)
			return
		}
		http.ServeFile(w, r, filepath.Join(clientDir, "index.html"))
	}
}

// withMiddleware adds permissive CORS (for local dev parity) and request logging.
func withMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		start := time.Now()
		next.ServeHTTP(w, r)
		log.Printf("%s %s (%s)", r.Method, r.URL.Path, time.Since(start))
	})
}
