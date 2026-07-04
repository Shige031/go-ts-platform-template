# myapp

`db/schema.sql` を Single Source of Truth とする Go × TypeScript ハイブリッド構成。
テンプレートからの立ち上げ手順は TEMPLATE.md を参照。

## コマンド

- dbスキーマ変更手順: db/README.md参照
- console/backendコマンド: console/backend/package.json参照
- console/frontendコマンド: console/frontend/package.json参照
- backend/workersコマンド: backend/workers/Makefile参照

## スキーマ変更のルール

- DB スキーマの手動編集は `db/schema.sql` のみ。マイグレーション (`db/migrations/`)、Prisma スキーマ、sqlc 生成コード (`backend/internal/db/`) は自動生成物なので直接編集しない
- 変更後は `make apply-db-schema-to-each-schema` で各アプリに同期する

## Go テストのルール

### サブテストとテーブル駆動テスト

- テストケースをリストにしてループで回すテーブル駆動テストを推奨する
  ```go
  tests := []struct {
      name string
      // 入力・期待値
  }{ /* ケース列挙 */ }
  for _, tt := range tests {
      t.Run(tt.name, func(t *testing.T) { /* ... */ })
  }
  ```
- 1 つの関数に対してテスト関数が複数あっても良い（テーブル駆動に収まらないケースは別関数で書く）

### `t.Error` vs `t.Fatal` の使い分け

- そのテストケースで**実際にテストしたい事柄**で fail した場合は `t.Error` / `t.Errorf` を使う
- **本来テストしたい箇所以外**（前段の処理、テストデータのセットアップなど）で fail した場合は `t.Fatal` / `t.Fatalf` を使う
- testify を使う場合: テスト対象の検証に `assert`、前提条件の検証に `require` を使い分ける

### テストデータと比較

- 構造体・マップ等の比較には `cmp.Diff()` を使う
  ```go
  if diff := cmp.Diff(want, got); diff != "" {
      t.Errorf("(-want +got):\n%s", diff)
  }
  ```
- `cmpopts.IgnoreFields()` でテスト対象外のフィールドを除外、`cmpopts.SortMaps()` で順序差異を吸収できる
- testify の `assert.Equal` / `assert.JSONEq` も利用可

### DB テスト

- DB 層のテストではモックを使わず、テスト用 DB に接続して実データで検証する
- `testhelper.SetupTestDB(t)` で接続プールを取得し、`t.Cleanup()` でデータ削除する
- 詳細は `.claude/skills/go-db-integration-testing/SKILL.md` を参照

### HTTP テスト

- ハンドラのテストには `httptest.NewRequest()` + `httptest.NewRecorder()` を使う
- 外部 API クライアントのテストには `httptest.NewServer` または `RoundTripper` stub を使う
- 詳細は `.claude/skills/go-http-handler-testing/SKILL.md` を参照
