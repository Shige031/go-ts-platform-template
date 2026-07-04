# Console Frontend

管理コンソール (myapp) の **フロントエンド** です。

- **UI**: React 19 + Vite 7 + TailwindCSS 4 + shadcn/ui + Radix UI
- **API**: GraphQL (Apollo Client v4) — `/myapp/graphql`
- **ルーティング**: react-router-dom v7
- **認証**: Firebase Auth (クライアント SDK)
- **フォーム**: react-hook-form + zod
- **型生成**: GraphQL Codegen (`@graphql-codegen/client-preset`)

セットアップ手順はルートの [README.md](../../README.md) を参照してください。

---

## ディレクトリ構成

```txt
src/
├── main.tsx              # エントリポイント
├── index.css             # グローバルスタイル (Tailwind)
├── router/               # ルーティング定義 (createBrowserRouter)
│
├── pages/                # ページコンポーネント
│   ├── NotFoundPage.tsx
│   ├── auth/             # ログイン
│   └── item/             # アイテム (サンプルドメイン)
│       ├── list/         # アイテム一覧
│       └── detail/
│           ├── new/      # 新規作成
│           ├── edit/     # 詳細・編集
│           └── shared/   # 編集/新規で共通の部品
│
├── providers/            # グローバル Provider
│   ├── AppProvider.tsx           # Apollo を束ねるルート Provider
│   └── ConsoleHeaderProvider.tsx # ヘッダー・パンくずの状態管理
│
├── auth/
│   ├── RequireAuth.tsx   # 認証ガード (Outlet でラップ)
│   ├── graphqls/         # IsLoggedIn クエリ等
│   └── helper/           # 認証エラー判定ヘルパ
│
├── components/
│   ├── layouts/
│   │   └── ConsoleLayout.tsx     # 認証後のメインレイアウト (サイドバー + コンテンツ)
│   ├── molecules/                # 業務 UI 部品
│   │   ├── Breadcrumb.tsx
│   │   ├── Clipboard/
│   │   ├── DataField.tsx
│   │   ├── DatePicker.tsx
│   │   ├── EmptyState.tsx
│   │   ├── Heading.tsx
│   │   ├── LoadingOverlay.tsx
│   │   ├── RequiredLabel.tsx
│   │   ├── SearchForm.tsx
│   │   ├── TableActionMenu.tsx
│   │   └── pagination/
│   └── ui/                       # shadcn/ui 基本コンポーネント
│
├── domain/               # ドメイン固有の定数・表示ロジック
│   └── item/
│       └── itemStatus.ts
│
├── hooks/                # 共通 hooks (useOffsetPagination など)
├── lib/                  # 外部サービス連携
│   ├── apollo/           # Apollo Client 設定
│   ├── firebase/         # Firebase 初期化・hooks
│   └── utils.ts          # shadcn/ui の cn() ヘルパ
├── util/                 # その他ユーティリティ
└── generated/            # GraphQL Codegen 生成物 (自動生成)
```

ページ単位のサブディレクトリは以下の規約で統一しています:

```
<page>/
├── <Page>.tsx            # ページコンポーネント
├── components/           # そのページ専用のサブコンポーネント
├── graphqls/             # *.graphql (codegen 対象)
└── hooks/                # ページ固有の hooks
```

---

## ルーティング

`src/router/router.tsx` で定義しています。認証が必要なページは `RequireAuth` + `ConsoleLayout` でラップされます。

| パス | ページ | 認証 |
|---|---|---|
| `/myapp/auth` | `AuthPage` (ログイン) | 不要 |
| `/myapp/items` | `ItemListPage` (アイテム一覧) | 必要 |
| `/myapp/items/new` | `ItemNewPage` (アイテム新規作成) | 必要 |
| `/myapp/items/:itemId` | `ItemDetailPage` (アイテム詳細・編集) | 必要 |
| `/myapp/404`, `/myapp/*` | `NotFoundPage` | — |

ページタイトルやパンくずは `<Route handle={{ title, breadcrumb }}>` に載せ、`ConsoleHeaderProvider` が参照します。

---

## コマンド (`package.json`)

| コマンド | 説明 |
|---|---|
| `pnpm dev` | Vite 開発サーバー — `http://localhost:3000` |
| `pnpm build` | `tsc -b && vite build` (型チェック + プロダクションビルド) |
| `pnpm preview` | ビルド成果物のプレビュー |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint |
| `pnpm format` | Prettier |
| `pnpm codegen` | GraphQL Codegen を 1 回実行 |
| `pnpm codegen:watch` | GraphQL Codegen を watch モードで実行 |

---

## 新しいページの追加

1. `src/pages/<section>/<subsection>/` にディレクトリを作成し、上記の規約 (`<Page>.tsx` / `components/` / `graphqls/` / `hooks/`) で配置
2. `graphqls/*.graphql` にクエリを書き、`pnpm codegen` で `src/generated/` に型を出力
3. `src/router/router.tsx` にルートを追加 (必要に応じて `handle` でタイトル・パンくずを指定)
4. サイドバーに導線を追加する場合は `src/components/layouts/ConsoleLayout.tsx` のナビを更新

---

## 環境変数

`console/frontend/.env.local` に `VITE_*` を定義します (雛形: `.env.local.example`):

```env
# Firebase
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...

# (オプション) 外部ログインページ URL
VITE_LOGIN_PAGE_URL=https://...
```

---

## GraphQL Codegen

- **設定**: `codegen.ts`
- **スキーマ参照先**: `http://localhost:12000/myapp/graphql` (console/backend をローカル起動しておく)
- **生成先**: `src/generated/` (`client-preset`)
- **ドキュメント対象**: `src/**/*.graphql`

`useTypeImports: true`, `enumsAsTypes: true` の設定で、バンドルに不要な型輸入を避けつつ enum は union 型として生成されます。

```bash
pnpm codegen         # 一度だけ生成
pnpm codegen:watch   # 監視モード (開発中推奨)
```

---

## Apollo Client

`src/lib/apollo/` に Apollo Client の設定があります。

- GraphQL エンドポイントは `/myapp/graphql` (Cookie セッションで認証)
- ログインは `AuthPage` で Firebase の ID Token を取得し `establishSession` ミューテーションでセッションを確立
- `ApolloProvider` は `src/providers/AppProvider.tsx` 内で注入

---

## スタイリング

- TailwindCSS 4 (Vite プラグイン `@tailwindcss/vite`)
- shadcn/ui (`components.json` 管理) — 追加は `pnpm dlx shadcn@latest add <component>`
- クラス名の結合は `src/lib/utils.ts` の `cn()` (`clsx` + `tailwind-merge`) を使用
- アイコンは `lucide-react`
