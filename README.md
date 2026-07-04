# myapp

> **テンプレートプロジェクトです。** 新システムの立ち上げ手順は [TEMPLATE.md](TEMPLATE.md) を参照してください。`myapp` はプロジェクト名のプレースホルダです。

`db/schema.sql` を Single Source of Truth として、各アプリの ORM / クエリ生成物 (Prisma スキーマ・sqlc 生成コード) を派生させる Go × TypeScript ハイブリッド構成です。

| コンポーネント | 役割 | 技術 |
|---|---|---|
| `db/` | DB スキーマ管理 (Single Source of Truth) | PostgreSQL 16 / psqldef / goose |
| `backend/server/` | 外部連携用の公開 REST API | Go / pgx / sqlc |
| `backend/workers/` | バッチ処理 (Cloud Run Jobs) | Go / pgx / sqlc |
| `console/backend/` | 管理コンソール API | NestJS / Apollo GraphQL / Prisma |
| `console/frontend/` | 管理コンソール UI | React / Vite / TailwindCSS / shadcn/ui |

---

## 技術スタック

### DB スキーマ管理 (`db/`)
- **PostgreSQL 16** - データベース (Cloud SQL / ローカルは Docker)
- **psqldef** - ローカル開発用: `schema.sql` → DB への即時反映
- **goose** (Go) - 本番デプロイ用: マイグレーション管理

### Backend (`backend/`) — Go
- **Go** / `net/http` (ServeMux)
- **pgx v5** - PostgreSQL ドライバ
- **sqlc** - `query.sql` + `db/schema.sql` から型安全なクエリを生成 (`backend/internal/db/`)
- `backend/server/` - 外部システム向け REST API
- `backend/workers/` - Cloud Run Jobs で定期実行されるバッチジョブ群
- **外部 API 連携の見本**: `backend/internal/infrastructure/exampleapi/`

### Console Backend (`console/backend/`) — NestJS
- **NestJS** + TypeScript
- **GraphQL** (Apollo Server) - 管理コンソール用 API (`/myapp/graphql`)
- **REST** - 外部システムからの埋め込み用 API (`/myapp/v1/*`)
- **Prisma** (`@prisma/adapter-pg`) - ORM (DB introspection で自動生成)
- **Firebase Admin** - 認証

### Console Frontend (`console/frontend/`) — React
- **React** + **Vite** + **TailwindCSS** + **shadcn/ui**
- **Apollo Client** - GraphQL クライアント
- **react-router-dom**
- **Firebase Auth** - 認証

### Infrastructure (`deployments/terraform/`)
- **Terraform** - IaC
- **GCP Cloud Run** - `backend/server` / `console/backend` / `console/frontend`
- **GCP Cloud Run Jobs** + **Workflows** - `backend/workers` の定期実行
- **GCP Cloud SQL** - マネージド PostgreSQL
- **GCP Artifact Registry** - コンテナレジストリ
- **GitHub Actions** - CI / CD (Workload Identity Federation)

---

## 前提条件

- **asdf** (推奨): Node.js / pnpm / Go のバージョン管理 (`.tool-versions` 参照)
- **Docker**: ローカル PostgreSQL (メイン + shadow) & Go サーバーの起動用
- **psqldef**: `schema.sql` をローカル DB に適用
  ```bash
  cd db/scripts && bash download-psqldef.bash && mv psqldef /usr/local/bin/
  ```

---

## クイックスタート

```bash
# 1. ツールのインストール (asdf)
asdf install

# 2. psqldef インストール
cd db/scripts && bash download-psqldef.bash && mv psqldef /usr/local/bin/ && cd ../..

# 3. DB (+ Go サーバー) 起動 — docker-compose
make db-up

# 4. DB スキーマ適用 & 各アプリのスキーマ同期
cd db && make db-push && cd ..
make apply-db-schema-to-each-schema

# 5. Console Backend セットアップ
cd console/backend
cp .env.example .env
pnpm install
pnpm start:dev          # http://localhost:12000/myapp/graphql

# 6. Console Frontend セットアップ (別ターミナル)
cd console/frontend
cp .env.example .env.local
pnpm install
pnpm dev                # http://localhost:3000

# 7. (オプション) Go サーバーをローカル実行したい場合
#    docker-compose で起動済みなら http://localhost:8080 で動作中
#    ホストから直接起動したい場合:
cd backend && go run ./server/cmd
```

### Workers (バッチ) のローカル実行

```bash
cd backend
go run ./workers/cmd <command-name>
```

利用可能なコマンド一覧は `backend/workers/README.md` を参照。

---

## プロジェクト構成

```
.
├── db/                                  # DB スキーマ管理 (Single Source of Truth)
│   ├── schema.sql                       # マスタースキーマ (これだけ手動編集)
│   ├── migrations/                      # goose マイグレーション (自動生成)
│   ├── scripts/                         # ヘルパースクリプト
│   ├── docker/                          # ローカル DB 設定
│   └── go.mod                           # Go ツール依存 (goose)
│
├── backend/                             # Go アプリケーション (REST + Workers)
│   ├── sqlc.yaml                        # sqlc 設定
│   ├── query.sql                        # sqlc 用クエリ定義 (手動編集)
│   ├── internal/
│   │   ├── db/                          # sqlc 生成コード (自動生成)
│   │   ├── env/ logger/ postgres/       # 共通インフラ
│   │   ├── infrastructure/exampleapi/   # 外部 API クライアントの見本
│   │   └── testhelper/                  # DB テストヘルパー
│   ├── server/                          # 外部連携用 REST API
│   └── workers/                         # Cloud Run Jobs (バッチ)
│
├── console/
│   ├── backend/                         # NestJS 管理コンソール API
│   │   ├── src/
│   │   │   ├── auth/                    # 認証 (Firebase)
│   │   │   ├── domain/                  # ドメインモジュール (GraphQL)
│   │   │   ├── external/v1/             # 埋め込み用 REST API
│   │   │   ├── lib/                     # Prisma, Firebase クライアント
│   │   │   └── util/                    # Guards, Decorators 等
│   │   ├── prisma/                      # Prisma スキーマ (db:pull で同期)
│   │   └── test/                        # e2e テスト
│   │
│   └── frontend/                        # React 管理コンソール UI
│       └── src/
│           ├── pages/ components/ providers/ lib/ router/
│           └── ...
│
├── docker-compose.yml                   # ローカル DB (メイン + shadow) + Go サーバー
├── Makefile                             # ルートコマンド
│
├── deployments/terraform/               # IaC (development / staging / production + module)
└── .github/workflows/                   # CI / CD
```

---

## DB スキーマの変更

スキーマ変更は `db/schema.sql` を編集するだけです。詳細は [`db/README.md`](db/README.md) を参照。

```bash
# 1. db/schema.sql を編集

# 2. ローカル DB に適用 & マイグレーション生成
cd db
make db-push                      # schema.sql → ローカル DB に反映
make create-migration-from-diff   # shadow DB との diff からマイグレーション自動生成

# 3. 各アプリのスキーマ / コード生成物を同期 (ルートで実行)
make apply-db-schema-to-each-schema
# → console/backend: prisma db pull + prisma generate
# → backend:         sqlc compile + sqlc generate
```

---

## Makefile コマンド (ルート)

| コマンド | 説明 |
|---|---|
| `make db-up` | DB (+ Go サーバー) を docker compose で起動 |
| `make db-down` | docker compose で停止 |
| `make db-reset` | ボリューム含めて削除して再起動 (データ全削除) |
| `make db-push` | `db/schema.sql` をローカル DB に適用 (psqldef) |
| `make apply-db-schema-to-each-schema` | Prisma スキーマ + sqlc 生成コードを DB から同期 |

---

## デプロイ

### GCP セットアップ

1. GCP プロジェクトを作成
2. 必要な API を有効化 (Cloud Run, Cloud Run Jobs, Cloud SQL, Artifact Registry, Secret Manager, Workflows)
3. Workload Identity Federation を設定 (GitHub Actions 用)
4. Service Account を作成

### Terraform

```bash
cd deployments/terraform/development   # or staging / production
terraform init
terraform plan
terraform apply
```

### GitHub Actions

`.github/workflows/` に以下のデプロイジョブがあります:

| ワークフロー | デプロイ対象 |
|---|---|
| `deploy-{env}-myapp-frontend.yml` | `console/frontend` → Cloud Run |
| `deploy-{env}-myapp-backend.yml` | `console/backend` → Cloud Run |
| `deploy-{env}-myapp-server.yml` | `backend/server` → Cloud Run |
| `deploy-{env}-myapp-workers.yml` | `backend/workers` → Cloud Run Jobs |
| `deploy-{env}-terraform.yml` | Terraform 適用 |

DB マイグレーションは Cloud SQL Proxy 経由で `goose up` が自動実行されます。

---

## テスト

- **Go**: `cd backend && go test ./...`
  - DB を使うテストは `docker compose up -d` で起動したローカル DB に接続 (`backend/internal/testhelper`)
- **Console Backend (NestJS)**:
  - Unit: `pnpm test`
  - e2e (GraphQL): `pnpm test:e2e`
  - e2e (REST): `pnpm test:e2e:rest`
- **Console Frontend**: `pnpm lint` / `pnpm typecheck`

テスト方針の詳細は `CLAUDE.md` および `.cursor/rules/` を参照してください。
