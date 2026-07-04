package exampleapi

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestNew(t *testing.T) {
	tests := []struct {
		name    string
		baseURL string
		wantErr bool
	}{
		{name: "スキーム付きURLで生成できる", baseURL: "https://api.example.com", wantErr: false},
		{name: "スキームなしURLはエラー", baseURL: "api.example.com", wantErr: true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, err := New(tt.baseURL)
			if tt.wantErr {
				assert.Error(t, err)
			} else {
				assert.NoError(t, err)
			}
		})
	}
}

func TestClient_GetWidget(t *testing.T) {
	t.Run("正常系: widget を取得できる", func(t *testing.T) {
		ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			assert.Equal(t, http.MethodGet, r.Method)
			assert.Equal(t, "/v1/widgets/widget-1", r.URL.Path)

			w.Header().Set("Content-Type", "application/json")
			_ = json.NewEncoder(w).Encode(map[string]any{
				"widget": map[string]any{
					"id":         "widget-1",
					"name":       "sample widget",
					"created_at": "2026-01-01T00:00:00Z",
				},
			})
		}))
		defer ts.Close()

		c, err := New(ts.URL)
		require.NoError(t, err)

		got, err := c.GetWidget(context.Background(), GetWidgetInput{WidgetID: "widget-1"})
		require.NoError(t, err)
		assert.Equal(t, "widget-1", got.ID)
		assert.Equal(t, "sample widget", got.Name)
		assert.Equal(t, time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC), got.CreatedAt)
	})

	t.Run("異常系: 404 はエラーを返す", func(t *testing.T) {
		ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
			http.Error(w, "not found", http.StatusNotFound)
		}))
		defer ts.Close()

		c, err := New(ts.URL)
		require.NoError(t, err)

		_, err = c.GetWidget(context.Background(), GetWidgetInput{WidgetID: "missing"})
		assert.Error(t, err)
	})
}

func TestClient_CreateWidget(t *testing.T) {
	t.Run("正常系: widget を作成できる", func(t *testing.T) {
		ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			assert.Equal(t, http.MethodPost, r.Method)
			assert.Equal(t, "/v1/widgets", r.URL.Path)
			assert.Equal(t, "application/json", r.Header.Get("Content-Type"))

			var req map[string]any
			require.NoError(t, json.NewDecoder(r.Body).Decode(&req))
			assert.Equal(t, "new widget", req["name"])

			w.Header().Set("Content-Type", "application/json")
			_ = json.NewEncoder(w).Encode(map[string]any{
				"widget": map[string]any{"id": "widget-2"},
			})
		}))
		defer ts.Close()

		c, err := New(ts.URL)
		require.NoError(t, err)

		got, err := c.CreateWidget(context.Background(), CreateWidgetInput{Name: "new widget"})
		require.NoError(t, err)
		assert.Equal(t, "widget-2", got.ID)
	})
}
