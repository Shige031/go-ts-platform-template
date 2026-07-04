---
name: react-best-practices
description: React 19 + Vercel Engineering ベースのパフォーマンス最適化・モダンパターンガイドライン。React コンポーネントの作成・レビュー・リファクタリング時に使用する。React 19 新機能の活用、re-render最適化、バンドルサイズ、データフェッチ、JSパフォーマンスをカバー。
user_invocable: true
---

# React Best Practices レビューガイド

Vercel Engineering の React Best Practices + React 19 公式ブログをベースに、本プロジェクト（React 19 SPA + Vite + Apollo Client + react-hook-form + Radix UI）向けに最適化したレビュー基準。

## レビュー時の使い方

変更されたファイルに対して、以下のカテゴリを優先度順にチェックする。全ルールを機械的に適用するのではなく、該当するパターンが存在する場合のみ指摘する。

---

## 0. React 19 モダンパターン — **HIGH**

React 19 で導入された新機能・変更を活用し、レガシーパターンを置き換える。新規コード作成時は React 19 パターンを優先する。

### 0.1 forwardRef を使わず ref を props で直接受け取る

**Impact: HIGH（コード簡素化、React 19 で forwardRef は非推奨方向）**

React 19 では関数コンポーネントが `ref` を通常の props として受け取れる。`forwardRef` は不要。

```tsx
// NG: React 18 以前のパターン
const MyInput = forwardRef<HTMLInputElement, Props>((props, ref) => {
  return <input ref={ref} {...props} />;
});

// OK: React 19 — ref を直接 props で受け取る
function MyInput({ placeholder, ref }: Props & { ref?: React.Ref<HTMLInputElement> }) {
  return <input placeholder={placeholder} ref={ref} />;
}
```

### 0.2 Context.Provider → Context で直接レンダリング

**Impact: MEDIUM（コード簡素化）**

React 19 では `<Context.Provider>` の代わりに `<Context>` を直接レンダリングできる。

```tsx
// NG: 旧パターン
<ThemeContext.Provider value={theme}>
  {children}
</ThemeContext.Provider>

// OK: React 19
<ThemeContext value={theme}>
  {children}
</ThemeContext>
```

### 0.3 use() で条件付きコンテキスト読み取り

**Impact: MEDIUM（条件分岐内でのコンテキスト読み取りが可能に）**

`use()` はフックのルール（トップレベルのみ）に縛られない。条件分岐や早期リターン後でもコンテキストやプロミスを読み取れる。

```tsx
// NG: useContext はトップレベルでしか呼べない
function Component({ showTheme }: Props) {
  const theme = useContext(ThemeContext); // 常に呼ばれる
  if (!showTheme) return null;
  return <div style={{ color: theme.color }}>...</div>;
}

// OK: use() は条件分岐内で呼べる
import { use } from 'react';

function Component({ showTheme }: Props) {
  if (!showTheme) return null;
  const theme = use(ThemeContext); // 必要な時だけ
  return <div style={{ color: theme.color }}>...</div>;
}
```

### 0.4 ref コールバックのクリーンアップ関数

**Impact: MEDIUM（DOM ref のクリーンアップが宣言的に書ける）**

React 19 では ref コールバックからクリーンアップ関数を返せる。ResizeObserver や IntersectionObserver の管理に有用。

```tsx
// NG: 別途 useEffect でクリーンアップ
function MeasuredComponent() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(handleResize);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref}>...</div>;
}

// OK: React 19 — ref コールバック内で完結
function MeasuredComponent() {
  return (
    <div ref={(node) => {
      if (!node) return;
      const observer = new ResizeObserver(handleResize);
      observer.observe(node);
      return () => observer.disconnect();
    }}>
      ...
    </div>
  );
}
```

### 0.5 useOptimistic で楽観的 UI 更新

**Impact: MEDIUM（Apollo mutation の UX 向上）**

非同期操作中に即座に UI を更新し、完了後に実際の値で上書きする。

```tsx
// NG: mutation 完了まで UI が変わらない
const handleToggle = async () => {
  await updateMutation({ variables: { paused: !isPaused } });
  // refetch して初めて UI 更新
};

// OK: 即座に UI を更新
import { useOptimistic } from 'react';

const [optimisticPaused, setOptimisticPaused] = useOptimistic(isPaused);

const handleToggle = async () => {
  setOptimisticPaused(!isPaused); // 即座に反映
  await updateMutation({ variables: { paused: !isPaused } });
};
```

### 0.6 useDeferredValue の初期値指定

**Impact: LOW-MEDIUM（初回レンダーの高速化）**

React 19 では `useDeferredValue` に初期値を渡せる。検索やフィルターの初回表示を高速化。

```tsx
// React 18: 初期値なし
const deferredQuery = useDeferredValue(query);

// React 19: 初期値あり — 初回レンダーは '' で即座に表示、query は遅延反映
const deferredQuery = useDeferredValue(query, '');
```

### 0.7 コンポーネント内での document metadata レンダリング

**Impact: LOW（SPA でも title 管理が簡素化）**

React 19 では `<title>`, `<meta>`, `<link>` をコンポーネント内でレンダリングすると自動的に `<head>` に移動する。react-helmet 等のライブラリが不要に。

```tsx
// OK: React 19 — コンポーネント内で直接
function ItemDetailPage({ item }: Props) {
  return (
    <>
      <title>{item.name} | MyApp</title>
      <meta name="description" content={`アイテム: ${item.name}`} />
      <div>...</div>
    </>
  );
}
```

---

## 1. Re-render 最適化 — **MEDIUM**

React の再レンダリングは最も頻繁に遭遇するパフォーマンス問題。特に react-hook-form + Apollo Client の組み合わせで注意が必要。

### 1.1 コンポーネント内でコンポーネントを定義しない

**Impact: HIGH（マウント毎にコンポーネント再生成、state がリセットされる）**

```tsx
// NG: レンダー毎に InnerComponent が再生成される
function Parent() {
  const InnerComponent = () => <div>inner</div>;
  return <InnerComponent />;
}

// OK: 外部で定義
const InnerComponent = () => <div>inner</div>;
function Parent() {
  return <InnerComponent />;
}
```

### 1.2 派生ステートは useEffect ではなくレンダリング中に計算する

**Impact: MEDIUM（不要な再レンダー1回分を削減）**

```tsx
// NG: effect で state を更新 → 余分な再レンダー
const [filteredItems, setFilteredItems] = useState<Item[]>([]);
useEffect(() => {
  setFilteredItems(items.filter((i) => i.active));
}, [items]);

// OK: レンダリング中に計算
const filteredItems = useMemo(() => items.filter((i) => i.active), [items]);
```

### 1.3 useWatch / watch の使い分け（react-hook-form）

**Impact: HIGH（フォーム全体の不要な再レンダーを防ぐ）**

```tsx
// NG: form.watch() はフォーム全体の変更で再レンダー
const allValues = form.watch();

// OK: useWatch で必要なフィールドだけ購読
const selectedRuleId = useWatch({
  control: form.control,
  name: `items.${itemIdx}.setting.categoryId`,
});
```

### 1.4 派生 boolean を購読する

**Impact: MEDIUM（オブジェクト全体ではなく必要な値だけ購読）**

```tsx
// NG: store 全体を購読
const store = useStore();
if (store.items.length > 0) { /* ... */ }

// OK: 必要な派生値だけ購読
const hasItems = useStore((s) => s.items.length > 0);
```

### 1.5 Effect の依存配列はプリミティブに絞る

**Impact: MEDIUM（オブジェクト参照変更による不要な effect 実行を防ぐ）**

```tsx
// NG: policy オブジェクト全体が依存 → 関係ない変更でも effect 発火
useEffect(() => {
  setBreadcrumbOverrideLabel(policy.name);
}, [policy]);

// OK: 必要なプリミティブだけ
useEffect(() => {
  setBreadcrumbOverrideLabel(policy.name);
}, [policy.name]);
```

### 1.6 useMemo で単純なプリミティブ式をラップしない

**Impact: LOW（memo のオーバーヘッドの方が高い）**

```tsx
// NG: memo のコストの方が高い
const isActive = useMemo(() => status === 'active', [status]);

// OK: 直接計算
const isActive = status === 'active';
```

### 1.7 デフォルトの非プリミティブ props を外に出す

**Impact: MEDIUM（memo 化コンポーネントの無効化を防ぐ）**

```tsx
// NG: レンダー毎に新しい参照
const Component = memo(({ items = [] }: Props) => { /* ... */ });

// OK: 安定した参照
const DEFAULT_ITEMS: Item[] = [];
const Component = memo(({ items = DEFAULT_ITEMS }: Props) => { /* ... */ });
```

### 1.8 functional setState でコールバックを安定化

**Impact: MEDIUM（useCallback の依存を減らし再レンダーを削減）**

```tsx
// NG: count が依存に入り、count 変更毎にコールバック再生成
const increment = useCallback(() => setCount(count + 1), [count]);

// OK: 依存なし
const increment = useCallback(() => setCount((c) => c + 1), []);
```

### 1.9 useState の遅延初期化

**Impact: LOW-MEDIUM（重い初期値計算を初回のみに限定）**

```tsx
// NG: レンダー毎に computeExpensiveDefault() が実行
const [value, setValue] = useState(computeExpensiveDefault());

// OK: 初回のみ実行
const [value, setValue] = useState(() => computeExpensiveDefault());
```

### 1.10 useRef で高頻度の一時的な値を保持

**Impact: MEDIUM（高頻度イベントでの不要な再レンダーを防ぐ）**

```tsx
// NG: マウス移動毎に再レンダー
const [position, setPosition] = useState({ x: 0, y: 0 });
const handleMouseMove = (e: MouseEvent) => setPosition({ x: e.clientX, y: e.clientY });

// OK: 再レンダー不要なら ref
const positionRef = useRef({ x: 0, y: 0 });
const handleMouseMove = (e: MouseEvent) => {
  positionRef.current = { x: e.clientX, y: e.clientY };
};
```

### 1.11 イベントハンドラにインタラクションロジックを置く

**Impact: MEDIUM（effect の乱用を防ぐ）**

```tsx
// NG: effect でユーザーアクションに反応
useEffect(() => {
  if (submitted) {
    toast({ title: '保存しました' });
  }
}, [submitted]);

// OK: イベントハンドラで直接実行
const handleSubmit = async (values: FormValues) => {
  await save(values);
  toast({ title: '保存しました' });
};
```

---

## 2. バンドルサイズ最適化 — **CRITICAL**

### 2.1 barrel file インポートを避ける

**Impact: CRITICAL（200-800ms のインポートコスト削減）**

lucide-react などの大きなライブラリは、直接インポートする。Vite は Next.js の `optimizePackageImports` がないため、barrel import がバンドルに影響する。

```tsx
// NG: lucide-react 全体をロード
import { Check, X, Menu } from 'lucide-react';

// OK: 直接インポート（Vite プロジェクト）
import Check from 'lucide-react/dist/esm/icons/check';
import X from 'lucide-react/dist/esm/icons/x';
import Menu from 'lucide-react/dist/esm/icons/menu';
```

> ただし lucide-react は deep import に `.d.ts` を提供しない場合がある。TypeScript エラーが出る場合は barrel import を許容し、Vite の `optimizeDeps` 設定で対応する。

### 2.2 重いコンポーネントの動的インポート

**Impact: CRITICAL（TTI と LCP に直接影響）**

```tsx
// NG: 初期バンドルに含まれる
import { HeavyEditor } from './HeavyEditor';

// OK: 必要時にロード（React.lazy）
const HeavyEditor = lazy(() => import('./HeavyEditor'));

function EditorPanel() {
  return (
    <Suspense fallback={<Skeleton />}>
      <HeavyEditor />
    </Suspense>
  );
}
```

### 2.3 条件付きモジュールローディング

**Impact: HIGH（使われない機能のコードを排除）**

```tsx
// NG: 常にロード
import { RichTextEditor } from './RichTextEditor';

// OK: 有効化時のみロード
const [Editor, setEditor] = useState<ComponentType | null>(null);
useEffect(() => {
  if (featureEnabled) {
    import('./RichTextEditor').then((m) => setEditor(() => m.RichTextEditor));
  }
}, [featureEnabled]);
```

---

## 3. クライアントサイドデータフェッチ — **MEDIUM-HIGH**

### 3.1 Apollo Client のキャッシュ活用

**Impact: HIGH（不要なネットワークリクエスト削減）**

```tsx
// NG: 常にネットワークから取得
const { data } = useQuery(SomeDocument, { fetchPolicy: 'network-only' });

// OK: キャッシュを活用（データが頻繁に変わらない場合）
const { data } = useQuery(SomeDocument, { fetchPolicy: 'cache-first' });

// OK: キャッシュを使いつつバックグラウンドで更新
const { data } = useQuery(SomeDocument, { fetchPolicy: 'cache-and-network' });
```

`fetchPolicy: 'network-only'` は保存直後の refetch や、常に最新が必要な場合に限定する。

### 3.2 グローバルイベントリスナーの重複排除

**Impact: MEDIUM（メモリリーク・パフォーマンス劣化の防止）**

```tsx
// NG: マウント毎にリスナー追加、クリーンアップなし
useEffect(() => {
  window.addEventListener('resize', handleResize);
}, []);

// OK: クリーンアップ付き
useEffect(() => {
  window.addEventListener('resize', handleResize);
  return () => window.removeEventListener('resize', handleResize);
}, []);
```

### 3.3 scroll イベントには passive リスナー

**Impact: MEDIUM（スクロールのジャンク防止）**

```tsx
useEffect(() => {
  const handler = () => { /* ... */ };
  window.addEventListener('scroll', handler, { passive: true });
  return () => window.removeEventListener('scroll', handler);
}, []);
```

---

## 4. レンダリングパフォーマンス — **MEDIUM**

### 4.1 条件付きレンダリングは三項演算子を使う

**Impact: LOW（falsy 値の意図しないレンダリングを防ぐ）**

```tsx
// NG: count が 0 のとき "0" がレンダリングされる
{count && <Badge count={count} />}

// OK: 明示的
{count > 0 ? <Badge count={count} /> : null}
```

### 4.2 静的 JSX をコンポーネント外に巻き上げる

**Impact: LOW-MEDIUM（不変な JSX の再生成を防ぐ）**

```tsx
// NG: レンダー毎に再生成
function Component() {
  const header = <h1 className="text-2xl font-bold">固定タイトル</h1>;
  return <div>{header}</div>;
}

// OK: 外に出す
const HEADER = <h1 className="text-2xl font-bold">固定タイトル</h1>;
function Component() {
  return <div>{HEADER}</div>;
}
```

### 4.3 content-visibility で長いリストを最適化

**Impact: MEDIUM（画面外要素のレンダリングコスト削減）**

```css
.list-item {
  content-visibility: auto;
  contain-intrinsic-size: 0 80px;
}
```

---

## 5. JavaScript パフォーマンス — **LOW-MEDIUM**

### 5.1 繰り返し検索には Map/Set を使う

**Impact: MEDIUM（O(n) → O(1) の検索）**

```tsx
// NG: 毎回 find で線形検索
for (const item of items) {
  const rule = distributionRules.find((r) => r.id === item.ruleId);
}

// OK: Map で O(1)
const ruleById = new Map(distributionRules.map((r) => [r.id, r]));
for (const item of items) {
  const rule = ruleById.get(item.ruleId);
}
```

### 5.2 複数の配列イテレーションを結合

**Impact: LOW-MEDIUM（ループ回数削減）**

```tsx
// NG: 3回ループ
const active = items.filter((i) => i.active);
const names = active.map((i) => i.name);
const sorted = names.sort();

// OK: 1回のループ + ソート
const names = items.reduce<string[]>((acc, i) => {
  if (i.active) acc.push(i.name);
  return acc;
}, []).sort();
```

### 5.3 早期リターン

**Impact: LOW（可読性とパフォーマンスの両方を改善）**

```tsx
// NG: 深いネスト
function process(data: Data | null) {
  if (data) {
    if (data.items.length > 0) {
      return data.items.map(/* ... */);
    }
  }
  return [];
}

// OK: 早期リターン
function process(data: Data | null) {
  if (!data || data.items.length === 0) return [];
  return data.items.map(/* ... */);
}
```

### 5.4 flatMap でフィルタとマップを1パスで

**Impact: LOW（配列の中間生成を削減）**

```tsx
// NG: 2パス
const results = items
  .filter((item) => item.type === 'active')
  .map((item) => item.name);

// OK: 1パス
const results = items.flatMap((item) =>
  item.type === 'active' ? [item.name] : [],
);
```

### 5.5 ループ外で RegExp を生成

**Impact: LOW（正規表現コンパイルコスト削減）**

```tsx
// NG: ループ毎にコンパイル
items.forEach((item) => {
  if (/complex-pattern/.test(item.value)) { /* ... */ }
});

// OK: 外で1回
const PATTERN = /complex-pattern/;
items.forEach((item) => {
  if (PATTERN.test(item.value)) { /* ... */ }
});
```

---

## レビューの進め方

1. 変更されたファイルを読む
2. 上記カテゴリのうち該当するパターンを特定する
3. 以下のフォーマットで指摘する:

```
### [カテゴリ] ルール名
- ファイル: `path/to/file.tsx:行番号`
- Impact: HIGH / MEDIUM / LOW
- 現状: 何が問題か
- 推奨: どう直すべきか
```

4. Impact が HIGH 以上のものは必ず指摘、LOW は件数が多い場合のみまとめて言及
5. プロジェクト固有の事情（Apollo のキャッシュ戦略、react-hook-form のパターン等）を考慮して、形式的な指摘を避ける

## レビュー優先順

| 優先度 | カテゴリ | 主な観点 |
|--------|----------|----------|
| 1 | React 19 モダンパターン | forwardRef 廃止、Context 簡素化、use() 活用 |
| 2 | バンドルサイズ最適化 | barrel import、動的 import、条件付きロード |
| 3 | Re-render 最適化 | 派生ステート、useWatch、依存配列 |
| 4 | クライアントサイドデータフェッチ | Apollo キャッシュ、イベントリスナー |
| 5 | レンダリングパフォーマンス | 条件付きレンダリング、静的 JSX |
| 6 | JavaScript パフォーマンス | Map/Set、早期リターン、ループ最適化 |
