---
name: go-http-handler-testing
description: Guide for writing Go HTTP handler tests using httptest. Covers request/response testing, table-driven patterns, auth headers, JSON body validation, and error response testing.
user_invocable: true
---

# Go HTTP ハンドラテストガイド

## 基本パターン

`httptest.NewRequest()` でリクエストを作り、`httptest.NewRecorder()` でレスポンスを記録する。

```go
req := httptest.NewRequest(http.MethodPost, "/endpoint", strings.NewReader(body))
rec := httptest.NewRecorder()

handler.ServeHTTP(rec, req)

assert.Equal(t, http.StatusOK, rec.Code)
assert.Equal(t, "application/json", rec.Header().Get("Content-Type"))
```

## テーブル駆動テストとの組み合わせ

ステータスコードとレスポンスボディの組み合わせが多いハンドラでは、テーブル駆動テストで網羅する。

```go
tests := []struct {
    name       string
    body       string
    wantStatus int
    wantBody   map[string]string
}{
    {
        name:       "valid request returns 200",
        body:       `{"user_id":"test-user"}`,
        wantStatus: http.StatusOK,
        wantBody:   map[string]string{"status": "accepted"},
    },
    {
        name:       "invalid JSON returns 400",
        body:       "not json",
        wantStatus: http.StatusBadRequest,
        wantBody:   map[string]string{"error": "invalid_json"},
    },
}

for _, tt := range tests {
    t.Run(tt.name, func(t *testing.T) {
        req := httptest.NewRequest(http.MethodPost, "/endpoint", strings.NewReader(tt.body))
        rec := httptest.NewRecorder()

        handler.ServeHTTP(rec, req)

        assert.Equal(t, tt.wantStatus, rec.Code)

        var respBody map[string]string
        require.NoError(t, json.NewDecoder(rec.Body).Decode(&respBody))
        assert.Equal(t, tt.wantBody, respBody)
    })
}
```

## 認証ヘッダのテスト

API キー等の認証ヘッダを含むリクエストは、テストケースの構造体にヘッダ値を含める。

```go
tests := []struct {
    name       string
    apiKey     string
    wantStatus int
}{
    {name: "no API key returns 401", apiKey: "", wantStatus: http.StatusUnauthorized},
    {name: "invalid API key returns 401", apiKey: "bad-key", wantStatus: http.StatusUnauthorized},
    {name: "valid API key returns 200", apiKey: validToken, wantStatus: http.StatusOK},
}

for _, tt := range tests {
    t.Run(tt.name, func(t *testing.T) {
        req := httptest.NewRequest(http.MethodPost, "/endpoint", strings.NewReader(body))
        if tt.apiKey != "" {
            req.Header.Set("X-API-Key", tt.apiKey)
        }
        rec := httptest.NewRecorder()
        handler.ServeHTTP(rec, req)
        assert.Equal(t, tt.wantStatus, rec.Code)
    })
}
```

## JSON レスポンスの検証

- レスポンスボディは JSON デコードしてから比較する（文字列比較より堅牢）
- デコードエラーは `require.NoError` で即座に失敗させる（前提条件の失敗）
- 簡単な JSON 比較には `assert.JSONEq` も利用可

## テーブル駆動に収まらないケース

DB の状態変更を伴うテスト（正常系で DB を更新し、その結果を検証するケース）はテーブル駆動テストとは別の `t.Run` サブテストとして書く。

```go
t.Run("valid request updates DB state", func(t *testing.T) {
    req := httptest.NewRequest(http.MethodPost, "/endpoint", strings.NewReader(body))
    req.Header.Set("X-API-Key", validToken)
    rec := httptest.NewRecorder()

    handler.ServeHTTP(rec, req)
    assert.Equal(t, http.StatusOK, rec.Code)

    // DB の状態を検証
    result, err := q.GetSomething(ctx, params)
    require.NoError(t, err)
    assert.Equal(t, expectedStatus, result.Status)
})
```

## カバーすべきケース

- 正常系（成功レスポンス）
- バリデーションエラー（不正な JSON、必須フィールド欠落、不正なフォーマット）
- 認証エラー（ヘッダなし、不正なトークン）
- ビジネスロジックエラー（無効な状態、期間外など）

## 外部サービスのスタブ

ハンドラが外部 API を呼び出す場合、`httptest.NewServer` でスタブサーバを立ててクライアントに注入する。詳細は `go-api-client-testing` skill を参照。
