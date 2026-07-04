# db/ - データベーススキーマ管理

このディレクトリはプロジェクトのデータベーススキーマを一元管理します。
**`db/schema.sql` を Single Source of Truth** とし、すべてのアプリケーション (console/backend, backend/server, backend/workers) が同じスキーマを共有します。

## 構成

```
db/
├── schema.sql           # マスタースキーマ (Single Source of Truth)
├── migrations/          # goose マイグレーション (自動生成)
├── scripts/
│   ├── create-migration.bash    # diff からマイグレーション自動生成
│   ├── drop-tables.bash         # 全テーブル削除
│   └── download-psqldef.bash    # psqldef ダウンロード
├── docker/
│   ├── postgres.env     # ローカル DB 接続情報
│   └── data/            # (ローカル DB のボリュームマウント先)
├── go.mod               # Go ツール依存 (goose)
└── Makefile
```

## 仕組み

```
              schema.sql を編集 (唯一の手動作業)
                      │
                      ▼
               make db-push (psqldef)
                      │
                      ▼
               PostgreSQL (ローカル DB)
                      │
       ┌──────────────┼──────────────┐
       ▼                             ▼
   prisma db pull               sqlc generate
  (DB introspection)          (schema.sql + query.sql)
       │                             │
       ▼                             ▼
 console/backend/              backend/internal/db/
 prisma/schema.prisma          *.sql.go
  (Prisma Client)               (sqlc 生成コード)
                                      │
                                      ├── backend/server/ (REST API)
                                      └── backend/workers/ (batch jobs)
```

### ポイント

- **手動で編集するのは `schema.sql` だけ** — 他はすべてコマンドで自動生成
- **マイグレーションは goose (Go) で管理** — shadow DB との diff から自動生成
- **console/backend (NestJS)** の Prisma スキーマは `pnpm db:pull` で DB introspection して生成
- **backend (Go)** のクエリは `query.sql` を編集し、`sqlc generate` で型安全なコードを生成

---

## 前提条件

| ツール      | 用途                 | インストール                                                         |
| ----------- | -------------------- | -------------------------------------------------------------------- |
| **Go**      | goose の実行         | `.tool-versions` で管理 (`asdf install`)                             |
| **psqldef** | schema.sql → DB 適用 | `bash scripts/download-psqldef.bash` で DL → PATH の通った場所に配置 |
| **Docker**  | ローカル PostgreSQL  | [Docker Desktop](https://www.docker.com/)                            |

---

## セットアップ

```bash
# 1. psqldef インストール
cd db/scripts
bash download-psqldef.bash
mv psqldef /usr/local/bin/   # PATH の通った場所に配置

# 2. DB 起動 (リポジトリルートで実行)
make db-up
# → PostgreSQL: localhost:5432 (メイン) / localhost:5433 (shadow)

# 3. スキーマ適用
cd db
make db-push
```

---

## スキーマ変更の手順

### 3 ステップで完了

```bash
# Step 1: db/schema.sql を編集 (これだけが手動作業)

# Step 2: ローカル DB に適用 & マイグレーション生成
cd db
make db-push                      # schema.sql → ローカル DB に反映
make create-migration-from-diff   # shadow DB との差分からマイグレーション自動生成

# Step 3: 各アプリのスキーマ / コード生成物を同期 (リポジトリルートで実行)
make apply-db-schema-to-each-schema
# 内部では以下が実行されます:
#   - console/backend: pnpm prisma db pull + prisma generate
#   - backend:         go tool sqlc compile + sqlc generate
```

> backend/ のクエリ (`backend/query.sql`) を変更した場合も `sqlc generate` が必要なので、
> 同じく `make apply-db-schema-to-each-schema` を実行してください。

### マイグレーション自動生成の仕組み

`make create-migration-from-diff` は内部で以下を行います:

1. shadow DB (port 5433) の全テーブルを削除
2. shadow DB に全 goose マイグレーションを適用 (現在のマイグレーション状態を再現)
3. `psqldef --dry-run` で shadow DB と `schema.sql` の差分を取得
4. 差分 SQL を goose マイグレーションファイル (`migrations/<timestamp>_.sql`) として保存

差分がなければ「No diff detected」と表示され、ファイルは生成されません。

---

## コミットに含めるもの

スキーマ変更時は以下をまとめてコミットしてください:

- `db/schema.sql` — 手動で編集したもの
- `db/migrations/<timestamp>_.sql` — 自動生成されたマイグレーション
- `console/backend/prisma/schema.prisma` — `db:pull` で自動更新されたもの
- `backend/internal/db/*.sql.go`, `backend/internal/db/models.go` 等 — `sqlc generate` で自動更新されたもの
- `backend/query.sql` を編集した場合はそのファイルも

---

## コマンド一覧

### db/Makefile

| コマンド                          | 説明                                                      |
| --------------------------------- | --------------------------------------------------------- |
| `make db-push`                    | schema.sql をローカル DB に適用 (psqldef)                 |
| `make diff`                       | schema.sql とローカル DB の差分を表示                     |
| `make migrate-up`                 | goose マイグレーションをローカル DB に適用                |
| `make migrate-status`             | マイグレーション状態を確認                                |
| `make create-migration-from-diff` | shadow DB との差分からマイグレーション自動生成            |
| `make drop-tables`                | ローカル DB の全テーブルを削除                            |
| `make drop-shadow-tables`         | shadow DB の全テーブルを削除                              |
| `make reset`                      | ローカル DB をリセット (全テーブル削除 & schema.sql 適用) |

### ルート Makefile (参考)

| コマンド                              | 説明                                               |
| ------------------------------------- | -------------------------------------------------- |
| `make db-up`                          | docker compose で DB (メイン + shadow) & Go サーバー起動 |
| `make db-down`                        | docker compose で停止                              |
| `make db-reset`                       | ボリューム含めて削除して再起動 (データ全削除)       |
| `make db-push`                        | schema.sql をローカル DB に適用                    |
| `make apply-db-schema-to-each-schema` | Prisma スキーマ + sqlc 生成コードを DB から同期    |

---

## 本番デプロイ

本番環境へのマイグレーションは GitHub Actions が自動で行います。
`.github/workflows/deploy-{env}-terraform.yml` または各アプリのデプロイフローから Cloud SQL Proxy 経由で `goose up` が実行されます。

---

## ローカル開発と本番の違い

|              | ローカル開発                        | CI / 本番デプロイ                          |
| ------------ | ----------------------------------- | ------------------------------------------ |
| スキーマ適用 | `make db-push` (psqldef で直接適用) | `goose up` (マイグレーション順次適用)      |
| 用途         | 素早く DB を最新状態に              | 安全にバージョン管理されたマイグレーション |

ローカルでは `make db-push` で schema.sql を直接 DB に反映するため、マイグレーションを1つずつ適用する必要はありません。
`make migrate-up` はローカルで goose の動作を確認したい場合に使用します (`make drop-tables` で全テーブル削除後に実行)。

---

## 注意事項

- **`schema.sql` だけを手動で編集してください** — Prisma スキーマ・sqlc 生成コード・マイグレーションはコマンドで自動生成されます
- `schema.sql` には `goose_db_version` テーブルも含まれています — goose の管理テーブルなので編集しないでください
- `db:pull` 時に `goose_db_version` は Prisma スキーマから自動で除去されます
- マイグレーションファイルは原則手動編集しないでください (データ移行等で必要な場合のみ)
- 破壊的変更 (テーブル削除・カラム型変更) は事前にデータ移行計画を立ててください
- ローカル DB を初期化したい場合: ルートで `make db-reset`
