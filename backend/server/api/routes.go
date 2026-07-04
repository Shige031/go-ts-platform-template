package api

import "net/http"

// apiPathPrefix は LB の URL map と揃えた公開 API のパス接頭辞。
const apiPathPrefix = "/myapp"

func (s *Server) RegisterRoutes(mux *http.ServeMux) {
	mux.HandleFunc("GET /health", healthHandler)

	app := http.NewServeMux()
	app.HandleFunc("POST /items", s.HandleCreateItem)
	app.HandleFunc("GET /items", s.HandleListItems)
	mux.Handle(apiPathPrefix+"/", http.StripPrefix(apiPathPrefix, app))
}
