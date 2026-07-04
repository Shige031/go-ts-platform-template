package api

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
)

// DB アクセスに到達しないバリデーションエラーのテスト。
// DB を使った正常系テストは testhelper.SetupTestDB(t) を利用して追加する
// （.claude/skills/go-db-integration-testing/SKILL.md 参照）。
func TestHandleCreateItem_Validation(t *testing.T) {
	tests := []struct {
		name       string
		body       string
		wantStatus int
		wantError  string
	}{
		{
			name:       "不正なJSONは400",
			body:       `{invalid`,
			wantStatus: http.StatusBadRequest,
			wantError:  "invalid_json",
		},
		{
			name:       "nameが空文字は400",
			body:       `{"name": ""}`,
			wantStatus: http.StatusBadRequest,
			wantError:  "name_required",
		},
		{
			name:       "nameが空白のみは400",
			body:       `{"name": "   "}`,
			wantStatus: http.StatusBadRequest,
			wantError:  "name_required",
		},
		{
			name:       "nameが256文字以上は400",
			body:       `{"name": "` + strings.Repeat("a", 256) + `"}`,
			wantStatus: http.StatusBadRequest,
			wantError:  "name_too_long",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			s := &Server{}
			req := httptest.NewRequest(http.MethodPost, "/items", strings.NewReader(tt.body))
			rr := httptest.NewRecorder()

			s.HandleCreateItem(rr, req)

			res := rr.Result()
			defer res.Body.Close()

			assert.Equal(t, tt.wantStatus, res.StatusCode)
			assert.Equal(t, "application/json", res.Header.Get("Content-Type"))
			assert.JSONEq(t, `{"error":"`+tt.wantError+`"}`, rr.Body.String())
		})
	}
}
