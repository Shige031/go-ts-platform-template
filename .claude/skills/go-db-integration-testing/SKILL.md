---
name: go-db-integration-testing
description: Guide for writing Go integration tests with a real test database. Covers test DB setup, data insertion, cleanup, and handler integration testing patterns.
user_invocable: true
---

# Go DB 統合テストガイド

DB アクセスを含むテスト（リポジトリ層、ハンドラ層）を書く際に参照する。

## 基本方針

- **モックは使わない**。テスト用 DB に接続し、実データで検証する
- モックではクエリの正しさやマイグレーションとの整合性を検証できないため、実 DB での統合テストを重視する

## テスト DB のセットアップ

`testhelper.SetupTestDB(t)` で接続プールを取得する。プールは `t.Cleanup` で自動的に閉じられる。

```go
func TestSomething(t *testing.T) {
    pool := testhelper.SetupTestDB(t)
    ctx := context.Background()
    // pool を使ってテストデータの INSERT やクエリの実行を行う
}
```

環境変数 `TEST_DATABASE_URL` でテスト DB の接続先を指定できる（デフォルト: `postgresql://app_user:password@localhost:5432/myapp_test?sslmode=disable`）。

## テストデータの管理

### INSERT パターン

テスト関数の冒頭で必要なデータを直接 INSERT する。

```go
_, err := pool.Exec(ctx, `
    INSERT INTO items (id, name, status, ...)
    VALUES ($1, $2, $3, ...)
`, itemID, "test-item", "DRAFT", ...)
require.NoError(t, err)
```

- INSERT のエラーは `require.NoError` で即座に失敗させる（前提条件の失敗）
- テストデータにはランダムな UUID を使い、テストケース間の干渉を防ぐ

### Cleanup パターン

`t.Cleanup` でテストデータを削除する。外部キー制約の順序に注意する。

```go
t.Cleanup(func() {
    // 子テーブルから先に削除
    _, _ = pool.Exec(ctx, `DELETE FROM child_items WHERE item_id = ANY($1)`, itemIDs)
    // 親テーブルを後に削除
    _, _ = pool.Exec(ctx, `DELETE FROM items WHERE id = ANY($1)`, itemIDs)
})
```

- Cleanup での削除エラーは無視して良い（`_, _ =`）
- `DELETE ... WHERE id = ANY($1)` でまとめて削除する

## sqlc 生成クエリの検証

`queries.New(pool)` で Querier を作り、生成されたクエリの結果を検証する。

```go
q := queries.New(pool)
result, err := q.GetSomething(ctx, params)
require.NoError(t, err)
assert.Equal(t, expected, result.Field)
```

## ハンドラとの統合テスト

DB テストデータのセットアップ後、`httptest` でハンドラを呼び出してエンドツーエンドで検証する。

```go
pool := testhelper.SetupTestDB(t)
// テストデータ INSERT ...

s := NewServer(pool, nil)
req := httptest.NewRequest(http.MethodPost, "/endpoint", strings.NewReader(body))
rec := httptest.NewRecorder()
s.HandleSomething(rec, req)

assert.Equal(t, http.StatusOK, rec.Code)
```

## 非同期処理の検証

ハンドラがレスポンス返却後に goroutine で非同期処理を行う場合、`time.Sleep` で処理完了を待ってから DB の状態を検証する。

```go
s.HandleConversion(rec, req)
assert.Equal(t, http.StatusOK, rec.Code)

time.Sleep(200 * time.Millisecond)

// DB の状態を確認
result, err := q.GetSomething(ctx, params)
require.NoError(t, err)
assert.Equal(t, expectedStatus, result.Status)
```

**注意**: `time.Sleep` は暫定的な手段。将来的にはチャネルやコールバックによる同期的な待機に置き換えることが望ましい。
