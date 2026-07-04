# Console Backend

管理コンソール (myapp) の **バックエンド API** です。

- **GraphQL API**: `/myapp/graphql` (NestJS 11 + Apollo Server 5) — 管理コンソール UI 向け
- **REST API**: `/myapp/v1/*` — 外部システム (埋め込みウィジェット等) 向け
- **ORM**: Prisma 7 (`@prisma/adapter-pg`) — スキーマは `../../db/schema.sql` からの DB introspection で自動生成
- **認証**: Firebase Admin

セットアップ手順はルートの [README.md](../../README.md) を参照してください。

---

## アーキテクチャ方針

本プロジェクトは `console/backend/CLAUDE.md` に準拠し、以下の制約を守ります:

- `domain/*` 配下では **DB に触るときは必ず Repository を経由** する
- `domain/*` から他モジュールに export してよいのは **Service のみ** (Repository / UseCase は外に出さない)
- **1 つの Repository が触れるテーブルは 1 つだけ**
- **1 クエリで 2 つ以上のテーブルを作成・更新してはならない** (トランザクションで複数 Repository を組み合わせる)
- GraphQL の N+1 は `DataLoader` で解消 (`util/dataloader` に基盤)
- ビジネスルールの事前検証は `util/guardrails` と各ドメインの `guardrails/` に分けて配置

---

## ディレクトリ構成

```txt
src/
├── main.ts                     # エントリポイント
├── app.module.ts               # ルートモジュール
├── env.ts                      # 環境変数スキーマ (zod)
├── schema.gql                  # GraphQL スキーマ (autoSchemaFile で自動生成)
├── generated/                  # Prisma Client (自動生成)
│
├── auth/                       # 認証モジュール (ログイン・現在ユーザー)
│   ├── auth.module.ts
│   ├── models/                 # GraphQL 型
│   ├── resolvers/              # GraphQL Resolver
│   └── usecases/
│
├── domain/                     # ドメインモジュール (GraphQL)
│   └── item/                   # サンプルドメイン: アイテム
│       ├── item.module.ts      # モジュール定義
│       ├── models/             # GraphQL 型
│       ├── dto/                # 入力型
│       ├── resolvers/          # GraphQL Resolver (認可は util/guards で)
│       ├── usecases/           # ユースケース (トランザクション境界)
│       └── repositories/       # DB アクセス (1 Repository = 1 テーブル)
│
├── external/                   # 外部システム向け REST API
│   └── v1/
│       ├── external.v1.module.ts
│       ├── external.v1.controller.ts       # Controller (`/myapp/v1/*`)
│       ├── items/                          # 公開アイテム一覧エンドポイント
│       │   └── find-published-items.usecase.ts
│       └── errors/                         # REST 向け例外整形
│           ├── error.ts
│           └── external-v1-exception.filter.ts
│
├── lib/                        # 外部ライブラリラッパ
│   ├── prisma/                 # PrismaService (PrismaModule で export)
│   └── firebase/               # Firebase Admin 初期化
│
└── util/                       # 共通ユーティリティ
    ├── guards/                 # 認証ガード (admin / user)
    ├── guardrails/             # 事前条件バリデーション基盤
    ├── decorators/             # カスタムデコレータ (CurrentUser 等)
    ├── exception/              # GraphQL エラー整形
    ├── pagination/             # ページネーション共通型
    ├── validation/             # class-validator 拡張
    ├── dataloader/             # DataLoader 基盤
    └── types/                  # 共通型定義

prisma/
└── schema.prisma               # Prisma スキーマ (`pnpm db:pull` で自動同期)

test/
├── e2e-main/                   # GraphQL e2e
├── e2e-rest/                   # REST (/myapp/v1) e2e
└── mocks/                      # テスト用モック
```

---

## コマンド (`package.json`)

| コマンド | 説明 |
|---|---|
| `pnpm start:dev` | NestJS 開発サーバー (watch) — `http://localhost:12000/myapp/graphql` |
| `pnpm start` | NestJS サーバー |
| `pnpm start:prod` | ビルド済み `dist/main.js` を起動 |
| `pnpm build` | `nest build` |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint (fix) |
| `pnpm format` | Prettier |
| `pnpm test` | Jest (unit) |
| `pnpm test:e2e` | GraphQL e2e (`test/e2e-main`) |
| `pnpm test:e2e:rest` | REST e2e (`test/e2e-rest`) |
| `pnpm db:pull` | `../../db` の DB から Prisma スキーマを再生成 & `GooseDbVersion` モデルを除去 |
| `pnpm prisma:generate` | Prisma Client の生成 |

> DB スキーマ変更時はルートで `make apply-db-schema-to-each-schema` を実行すれば
> `db:pull` + `prisma:generate` が自動で走ります。

---

## 新しいドメインモジュールの追加

### 1. DB スキーマを更新

`db/schema.sql` にテーブルを追加し、マイグレーションと Prisma スキーマを同期します:

```bash
# db/schema.sql を編集後:
cd ../../db
make db-push                      # schema.sql → ローカル DB に反映
make create-migration-from-diff   # goose マイグレーション自動生成

# 各アプリのスキーマ / コード生成物を同期 (ルートで実行)
cd ..
make apply-db-schema-to-each-schema
```

### 2. ドメインモジュールを作成

既存の `item` を参考に `src/domain/<your-entity>/` を作成:

```
src/domain/<your-entity>/
├── <your-entity>.module.ts     # モジュール定義
├── models/                     # GraphQL 型
├── dto/                        # 入力型
├── resolvers/                  # GraphQL Resolver (認可は util/guards で)
├── usecases/                   # ユースケース (トランザクション境界)
├── services/                   # 他モジュールへ export する窓口
├── repositories/               # DB アクセス (1 Repository = 1 テーブル)
├── guardrails/                 # ビジネスルール検証 (必要に応じて)
└── dataloader/                 # N+1 解消用 (必要に応じて)
```

### 3. AppModule に登録

`src/app.module.ts`:

```typescript
import { YourEntityModule } from './domain/your-entity/your-entity.module';

@Module({
  imports: [
    // ...既存のモジュール
    YourEntityModule,
  ],
})
export class AppModule {}
```

### 4. GraphQL スキーマの反映

`autoSchemaFile` 設定により、開発中は `src/schema.gql` が自動更新されます。
これを Frontend 側の GraphQL Codegen から参照するため、`pnpm start:dev` を起動した状態でフロントの `pnpm codegen` を実行してください。

---

## エンドポイント

| パス | 用途 |
|---|---|
| `POST /myapp/graphql` | 管理コンソール UI からの GraphQL (認証: Firebase ID Token) |
| `GET /myapp/graphql` | GraphiQL (`NODE_ENV !== 'production'`) |
| `GET /myapp/v1/items` | 外部システム向け: 公開中 (PUBLISHED) アイテムの一覧取得 |

REST 用の例外整形は `external/v1/errors/` を参照。

---

## 関連ファイル

| ファイル | 説明 |
|---|---|
| `prisma/schema.prisma` | Prisma スキーマ (`pnpm db:pull` で自動同期) |
| `prisma.config.ts` | Prisma CLI 設定 |
| `../../db/schema.sql` | DB マスタースキーマ (変更はここで行う) |
| `../../docker-compose.yml` | 開発用 PostgreSQL (メイン + shadow) |
| `./CLAUDE.md` | このモジュール固有のコーディング規約 |
