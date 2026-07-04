# このテンプレートについて

Go × TypeScript ハイブリッド構成のシステムを素早く立ち上げるためのテンプレートです。
`db/schema.sql` を Single Source of Truth とし、各アプリのスキーマ・コード生成物を派生させる設計思想に基づいています。

設計思想の詳細:

- 前編: https://tech.repro.io/entry/2026/04/27/140536
- 後編: https://tech.repro.io/entry/2026/04/30/124336

## 設計思想の要点

1. **役割ごとの技術分離**
   - Go (`backend/`): 高スループットが必要な公開 API、大量データを並列処理するバッチ
   - TypeScript (`console/`): 複雑なドメインロジックと頻繁な仕様変更がある管理コンソール (API + UI)
2. **データ中心設計**
   - `db/schema.sql` だけを手動編集し、Prisma スキーマ (`prisma db pull`) と sqlc 生成コード (`sqlc generate`) を派生させる
   - 「schema.sql を見ればシステム全体の DB 構造が分かる」状態を維持する
3. **AI 開発との親和性**
   - コンポーネントごとの責務が明確なためファイル配置ミスが起きにくい
   - 手動編集ファイルと自動生成ファイルの境界が明確
   - `CLAUDE.md` にテスト方針・コマンドを集約

## テンプレートの使い方

### 1. プロジェクト名の置換

このテンプレートはプレースホルダとして `myapp` / `MYAPP` を使っています。新しいプロジェクト名に一括置換してください。

```bash
# 例: プロジェクト名を loyalty-hub にする場合
grep -rl 'myapp' --exclude-dir=node_modules --exclude-dir=.git . | xargs sed -i '' 's/myapp/loyalty-hub/g'
grep -rl 'MYAPP' --exclude-dir=node_modules --exclude-dir=.git . | xargs sed -i '' 's/MYAPP/LOYALTY_HUB/g'
```

置換対象の例:

| 箇所 | プレースホルダ |
|---|---|
| DB 名 / docker コンテナ名 / network 名 | `myapp` |
| Go モジュール名 (`backend/go.mod`, `db/go.mod`) | `myapp/backend` など |
| URL パスプレフィックス (console) | `/myapp/graphql`, `/myapp/v1/*` |
| GitHub Actions のワークフロー名・シークレット名 | `myapp` / `MYAPP` |
| Cloud Run サービス名・Artifact Registry 名 (Terraform) | `myapp-*` |

### 2. GCP 環境固有値の設定

Terraform / GitHub Actions 内の `<GCP_PROJECT_ID>` 等の山括弧プレースホルダを実際の値に置き換えてください。
GCP の手動セットアップ手順 (API 有効化、Workload Identity Federation、Service Account) は `README.md` のデプロイ節を参照。

### 3. サンプルドメインの置き換え

テンプレートには動作確認用のサンプルエンティティ `items` (`ItemStatus` enum 付き) が全レイヤーを貫通する形で入っています:

- `db/schema.sql` — items テーブル定義
- `backend/query.sql` + `backend/internal/db/` — sqlc クエリと生成コード
- `backend/server/` — items REST API
- `backend/workers/` — items を処理するサンプルバッチ
- `console/backend/src/domain/item/` — GraphQL モジュール
- `console/frontend/src/pages/` — items 管理画面

実際のドメインを実装する際は、この items の縦の流れを見本にして各レイヤーを追加し、最後に items を削除してください。

### 4. スキーマ変更の流れ (開発の基本サイクル)

```bash
# 1. db/schema.sql を編集（手動編集はこのファイルだけ）
# 2. ローカル DB に適用 & マイグレーション自動生成
cd db && make db-push && make create-migration-from-diff && cd ..
# 3. 各アプリの生成物を同期
make apply-db-schema-to-each-schema
```

### 5. 不要コンポーネントの削除

すべてのコンポーネントが必要とは限りません。不要なら丸ごと削除できます:

- 公開 API が不要 → `backend/server/` と対応するワークフロー・Terraform モジュールを削除
- バッチが不要 → `backend/workers/` と Cloud Run Jobs / Workflows 関連を削除
- 管理コンソールが不要 → `console/` を削除

### 6. チェックリスト

- [ ] `myapp` / `MYAPP` を新プロジェクト名に置換した
- [ ] `<GCP_PROJECT_ID>` 等のプレースホルダを設定した
- [ ] `.env.example` を各所で `.env` にコピーして値を設定した
- [ ] `README.md` / `CLAUDE.md` の記述を新プロジェクトに合わせて更新した
- [ ] `make db-up && cd db && make db-push` でローカル DB が立ち上がる
- [ ] `make apply-db-schema-to-each-schema` が通る
- [ ] `cd backend && go build ./... && go test ./...` が通る
- [ ] `cd console/backend && pnpm install && pnpm build` が通る
- [ ] `cd console/frontend && pnpm install && pnpm build` が通る
- [ ] サンプルの items を実ドメインに置き換えた（または見本として残す判断をした）
- [ ] この TEMPLATE.md を削除した
