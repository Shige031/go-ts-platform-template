# backend/workers

**Cloud Run Jobs** として動作するバッチ群です。
`google/subcommands` により 1 バイナリ・マルチコマンド構成になっており、スケジューラ（GCP Workflows / Cloud Scheduler 等）から各コマンドを実行します。

- 実行基盤: **GCP Cloud Run Jobs** (`maxInstances=1`)
- DB アクセス: **sqlc** 生成コード (`backend/internal/db/`) + `pgx/v5`
- 外部 API: `backend/internal/infrastructure/` 配下のクライアントを利用

---

## 実行方法

```bash
# リポジトリルートで docker compose up -d を実行済みの前提 (DB が起動している)
cd backend
go run ./workers/cmd <command-name>

# 例
go run ./workers/cmd publish-scheduled-items
go run ./workers/cmd help                 # サブコマンド一覧
go run ./workers/cmd flags <command>      # 指定コマンドのフラグ一覧
```

ビルド:

```bash
cd backend/workers
make build            # → workers/bin/main
make test             # backend/workers/... のテスト実行
make lint             # go vet
make fmt              # gofmt
```

---

## ディレクトリ構成

```
backend/workers/
├── cmd/                                  # main + サブコマンド登録
│   ├── main.go                           # subcommands の登録・ディスパッチ
│   └── publish-scheduled-items.go
├── handlers/                             # 各バッチの実装本体 (純粋ロジック)
│   └── publish_scheduled_items/
├── initialize/
│   └── initialize.go                     # env / logger / trace context の初期化
├── internal/
│   └── testhelper/                       # workers 専用テストヘルパ (DB ロック・slog キャプチャ)
├── Dockerfile
└── Makefile
```

`cmd/*.go` は薄いラッパです。DB プール・依存注入を組み立てて `handlers/<name>` の関数に処理を委譲します。
共通のインフラコード (DB 接続・ロガー・env・外部 API クライアント・sqlc 生成物) は `backend/internal/` から読み込みます。

バッチを追加する場合:

1. `handlers/<name>/` にロジック本体とテストを追加する
2. `cmd/<name>.go` に `subcommands.Command` 実装のラッパを追加する
3. `cmd/main.go` の `groupedSubCommands` に登録する

---

## バッチ処理

### publish-scheduled-items

`DRAFT` ステータスの items を `PUBLISHED` に更新するサンプルバッチです。

- **対象**: `items.status = 'DRAFT'`
- **外部 API**: なし
- **更新カラム**: `items.status`, `items.updated_at`

---

## 共通設計

| 項目               | 値                                                                     |
| ------------------ | ---------------------------------------------------------------------- |
| エラーハンドリング | エラーをログ出力して非0終了。失敗分は次回バッチで再処理（冪等性を保証）  |
| 単一インスタンス   | Cloud Run Jobs `maxInstances=1` を前提                                  |
| ロギング           | `slog` + `trace_id` をコンテキストに伝搬 (`backend/internal/logger`)     |

---

## テスト

```bash
cd backend
go test ./workers/...
```

- `handlers/<name>/*_test.go` にテストを配置
- DB を使うテストは `testhelper.SetupTestDB(t)` で接続プールを取得 (`backend/internal/testhelper`)
- パッケージ間の DB 操作は `workers/internal/testhelper` のアドバイザリロック (`RunWithDBLock`) で直列化
- 外部 API は `httptest.NewServer` で差し替え

テスト方針の詳細はリポジトリルートの `CLAUDE.md` を参照してください。
