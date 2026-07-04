package api

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgtype"

	"myapp/backend/internal/db"
)

const maxItemNameLength = 255

func writeJSONError(w http.ResponseWriter, statusCode int, errorCode string) {
	w.WriteHeader(statusCode)
	if err := json.NewEncoder(w).Encode(map[string]string{"error": errorCode}); err != nil {
		slog.Error("write JSON error response",
			slog.String("error_code", errorCode),
			slog.Int("status", statusCode),
			slog.Any("encode_error", err))
	}
}

type createItemRequest struct {
	Name        string  `json:"name"`
	Description *string `json:"description"`
}

type itemResponse struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Description *string   `json:"description"`
	Status      string    `json:"status"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

func toItemResponse(item db.Item) itemResponse {
	var description *string
	if item.Description.Valid {
		description = &item.Description.String
	}
	return itemResponse{
		ID:          item.ID.String(),
		Name:        item.Name,
		Description: description,
		Status:      string(item.Status),
		CreatedAt:   item.CreatedAt.Time,
		UpdatedAt:   item.UpdatedAt.Time,
	}
}

// HandleCreateItem は POST /items のハンドラ。item を1件作成する。
func (s *Server) HandleCreateItem(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var req createItemRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSONError(w, http.StatusBadRequest, "invalid_json")
		return
	}

	name := strings.TrimSpace(req.Name)
	if name == "" {
		writeJSONError(w, http.StatusBadRequest, "name_required")
		return
	}
	if len(name) > maxItemNameLength {
		writeJSONError(w, http.StatusBadRequest, "name_too_long")
		return
	}

	var description pgtype.Text
	if req.Description != nil {
		description = pgtype.Text{String: *req.Description, Valid: true}
	}

	item, err := s.queries.CreateItem(r.Context(), db.CreateItemParams{
		Name:        name,
		Description: description,
	})
	if err != nil {
		slog.ErrorContext(r.Context(), "failed to create item", slog.Any("error", err))
		writeJSONError(w, http.StatusInternalServerError, "internal_error")
		return
	}

	w.WriteHeader(http.StatusCreated)
	if err := json.NewEncoder(w).Encode(toItemResponse(item)); err != nil {
		slog.ErrorContext(r.Context(), "create item: encode JSON", slog.Any("error", err))
	}
}

// HandleListItems は GET /items のハンドラ。item を作成日時の降順で返す。
func (s *Server) HandleListItems(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	items, err := s.queries.ListItems(r.Context())
	if err != nil {
		slog.ErrorContext(r.Context(), "failed to list items", slog.Any("error", err))
		writeJSONError(w, http.StatusInternalServerError, "internal_error")
		return
	}

	responses := make([]itemResponse, 0, len(items))
	for _, item := range items {
		responses = append(responses, toItemResponse(item))
	}

	if err := json.NewEncoder(w).Encode(map[string]any{"items": responses}); err != nil {
		slog.ErrorContext(r.Context(), "list items: encode JSON", slog.Any("error", err))
	}
}
