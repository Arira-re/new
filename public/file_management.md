# プロジェクト構成（最新版）

> 変数・関数の命名は  
> https://qiita.com/rkonno/items/1b30daf83854fecbb814  
> を参考にしています。  
> スタイルは Tailwind CSS を使用しています。

- 注意: `src/App.jsx` と `src/main.jsx` はアプリ全体の骨格なので、原則として編集しないでください。

---

## 1. ディレクトリ構成

```text
.
├─ public/
│  ├─ file_management.md          # このドキュメント（/test から参照）
│  ├─ API_REFERENCE_auth.md       # 認証APIの説明（任意）
│  └─ Git_Management.md           # Git運用ルール（任意）
│
├─ src/
│  ├─ api/
│  │  └─ client.js                # axios クライアント（CSRF 対応）
│  │
│  ├─ assets/
│  │  └─ index.css                # Tailwind / テーマ定義 / ベーススタイル
│  │
│  ├─ components/
│  │  ├─ MarkdownLoader.jsx       # public の Markdown を読み込んで表示
│  │  └─ Seo.jsx                  # ページ単位の <head> / OGP 設定
│  │
│  ├─ components/my-ui/
│  │  ├─ Header.jsx               # 共通ヘッダー（認証状態に応じたメニュー）
│  │  ├─ HeaderPc.jsx             # PC 用ヘッダーUI（実装は別ファイル）
│  │  ├─ HeaderMobile.jsx         # モバイル用ヘッダーUI（実装は別ファイル）
│  │  ├─ Footer.jsx               # 共通フッター
│  │  └─ index.js                 # Header / Footer のまとめ export
│  │
│  ├─ contexts/
│  │  ├─ AuthContext.jsx          # React Context 本体
│  │  ├─ AuthProvider.jsx         # 認証状態管理（ログイン/ログアウト等）
│  │  └─ useAuth.jsx              # 認証用カスタムフック
│  │
│  ├─ layout/
│  │  ├─ MainLayout.jsx           # 全ページ共通レイアウト（Header/Footer を含む）
│  │  └─ ArticleLayout.jsx        # 記事サンプル用レイアウト（Seo + 記事表示）
│  │
│  ├─ pages/
│  │  ├─ admin/
│  │  │  ├─ AdminDashboard.jsx    # 管理ダッシュボード（企業化/メモ管理など）
│  │  │  └─ AdminLogin.jsx        # 管理者ログイン
│  │  │
│  │  ├─ auth/
│  │  │  ├─ Sign-in.jsx           # サインイン
│  │  │  ├─ Sign-up.jsx           # サインアップ
│  │  │  ├─ Sign-up-re.jsx        # サインアップ完了画面
│  │  │  ├─ PasswordResetRequest.jsx  # パスワードリセット要求
│  │  │  └─ PasswordResetConfirm.jsx  # パスワードリセット確定
│  │  │
│  │  ├─ event/
│  │  │  ├─ EventListPage.jsx     # イベント一覧（カード＋ソート・検索）
│  │  │  ├─ EventDetailPage.jsx   # イベント詳細（Markdown 本文 + 開催日）
│  │  │  ├─ EventCreatePage.jsx   # イベント作成フォーム
│  │  │  └─ EventEditPage.jsx     # イベント編集フォーム
│  │  │
│  │  ├─ main/
│  │  │  ├─ Home.jsx              # トップページ（Test ドキュメント等）
│  │  │  ├─ About.jsx             # サービス説明
│  │  │  ├─ Contact.jsx           # お問い合わせ（Google Form 埋め込み）
│  │  │  └─ Test.jsx              # public/ の Markdown 一覧表示（Accordion）
│  │  │
│  │  └─ status/
│  │     ├─ StatusPage.jsx        # 4xx/5xx 共通レイアウト
│  │     ├─ NotFoundPage.jsx      # 404 ページ
│  │     ├─ ForbiddenPage.jsx     # 403 ページ
│  │     └─ ErrorPage.jsx         # 500 相当のエラーページ
│  │
│  ├─ routes/
│  │  ├─ MainRoutes.jsx           # 画面ルーティング定義
│  │  ├─ AdminRoutes.jsx          # 管理者専用ルートガード
│  │  └─ EventCreatorRoutes.jsx   # 企業アカウント/管理者専用ガード
│  │
│  ├─ App.jsx                     # ルート構成（Router + AuthProvider + Layout）
│  └─ main.jsx                    # React エントリポイント
│
├─ index.html                     # SPA エントリ HTML
├─ vite.config.js                 # Vite 設定（alias / dev proxy など）
├─ jsconfig.json                  # パスエイリアス (@ → src)
├─ package.json                   # 依存パッケージ
├─ eslint.config.js               # ESLint 設定
└─ components.json                # shadcn/ui 設定
```

### フォルダごとの役割

- **public/**
  - HTML からそのまま配信したい静的ファイル置き場。
  - Markdown ドキュメント（`file_management.md`, `API_REFERENCE_auth.md`, `Git_Management.md` など）もここに配置し、`/test` ページから閲覧する。

- **src/api/**
  - フロントエンドからバックエンド API（Django）を叩くためのクライアント。
  - CSRF 対応・`withCredentials` 等をこの層に閉じ込める。

- **src/assets/**
  - Tailwind CSS の設定・共通テーマトークン・ベースのタイポグラフィなどを定義。
  - 画面デザインの土台になる部分。

- **src/components/**
  - 単機能コンポーネントや UI コンポーネント。
  - ページに依存しない汎用コンポーネントをここに置く。

- **src/components/my-ui/**
  - サイト全体で共通して使う UI（Header/Footer 等）。
  - ページの大枠を構成する要素。

- **src/contexts/**
  - React Context / Provider / カスタムフックで構成されるグローバル状態管理。
  - 認証情報や権限情報をアプリ全体で共有する。

- **src/layout/**
  - ページをラップするレイアウトコンポーネント（共通ヘッダー・フッターなどをまとめる）。

- **src/pages/**
  - URL（ルーティング）に 1:1 対応する「画面」。
  - `admin / auth / event / main / status` といった用途別フォルダに分割。

- **src/routes/**
  - `react-router-dom` によるルート定義と、認可ガード。
  - ロールに応じたアクセス制御（管理者・企業アカウントなど）を行う。

- **ルート直下ファイル**
  - Vite / ESLint / Tailwind / shadcn/ui などの設定。

---

## 2. 各ファイルの仕様・役割

### 2-1. public 配下

- **`public/file_management.md`（このファイル）**
  - プロジェクトのディレクトリ構成・各ファイルの役割を説明。
  - `/test` ページの Accordion から `MarkdownLoader` 経由で表示される。

- **`public/API_REFERENCE_auth.md`**
  - 認証 API（`/api/auth/...`）に関する仕様・リクエスト/レスポンス例をまとめる想定。
  - `/test` ページの「API Reference」から参照。

- **`public/Git_Management.md`**
  - Git のブランチ運用、コミットメッセージ規約などを記述する想定。
  - `/test` ページの「Gitルール」から参照。

---

### 2-2. API クライアント（`src/api`）

#### `src/api/client.js`

- **役割**
  - Django バックエンド向けの共通 axios インスタンス。
  - CSRF トークン (`csrftoken`) を `X-CSRFToken` ヘッダに自動付与。
  - same-origin 前提で `baseURL: "/"` を使用し、`withCredentials: true` でセッション Cookie を送受信。

- **主な仕様**
  - `api.get("/api/auth/csrf/")` を呼ぶことで CSRF Cookie を事前に確保。
  - すべてのリクエストで `document.cookie` から `csrftoken` を抽出し、`X-CSRFToken` を付与（既にヘッダ指定がある場合は尊重）。

---

### 2-3. スタイル / Tailwind（`src/assets`）

#### `src/assets/index.css`

- Tailwind CSS / `tw-animate-css` / `@tailwindcss/typography` を読み込み。
- `:root` / `.dark` で OKLCH ベースのカラー変数を定義し、`@theme inline` で Tailwind のトークンにマッピング。
- `@layer base` で
  - 全要素に `border-border` / `outline-ring/50`
  - `body` に `bg-background text-foreground`
- タイポグラフィのベース設定
  - `h1`〜`h5`, `p` に対して Tailwind のユーティリティでサイズ・余白・ウェイトを指定。
- `.prose` ユーティリティ
  - `max-w-3xl` で読みやすい幅の本文用レイアウト。

---

### 2-4. 共通コンポーネント（`src/components`）

#### `src/components/Seo.jsx`

- **目的**
  - 各ページの `<title>` / `<meta name="description">` / OGP 基本タグを一元管理。

- **主な props**
  - `title`: ページ固有タイトル。
  - `description`: ページ固有 description（省略時はデフォルト文言を使用）。
  - `robots`: `"noindex"` などの robots 設定。
  - `helmet`: `ArticleLayout` との互換用に `{ title, description }` などをまとめたオブジェクトで渡せる。
  - `children`: 追加の `<meta>` 等を注入したい場合に使用。

- **その他**
  - サイト共通名 `siteName` をもとに `「ページタイトル | サイト名」` の形式で `<title>` を生成。

#### `src/components/MarkdownLoader.jsx`（存在前提）

- **役割**
  - `src` で指定されたパス（例: `/file_management.md`）から Markdown を fetch。
  - `react-markdown` + `remark-gfm` で HTML にレンダリングし、`Test` ページなどで表示。

---

### 2-5. 共通 UI（`src/components/my-ui`）

#### `Header.jsx`

- **役割**
  - PC / モバイルそれぞれのヘッダー UI をまとめるコンテナ。
  - 認証状態を `useAuth()` から取得し、メニューの表示／非表示を制御。

- **主な挙動**
  - `useAuth` から `user`, `isAuthenticated`, `isCorporate`, `isAdmin`, `logout` を取得。
  - プロフィールメニュー（PC）の開閉状態を管理（外側クリック・Escape で閉じる）。
  - モバイルメニューの開閉状態を管理。
  - 「イベント作成」などの遷移で `navigate("/events/new")` を使用。

- 実際の UI 部分は `HeaderPc.jsx` / `HeaderMobile.jsx` に分離（ここではロジックと状態管理のみ）。

#### `Footer.jsx`

- シンプルなコピーライト表示コンポーネント。

#### `index.js`

- `Header` / `Footer` をまとめて export し、`MainLayout` から読みやすくするためのエントリ。

---

### 2-6. 認証コンテキスト（`src/contexts`）

#### `AuthContext.jsx`

- `createContext(undefined)` で Context を生成し export。
- 実際の値は `AuthProvider` 側で設定。

#### `AuthProvider.jsx`

- **役割**
  - 認証状態（`user`）と、その周辺情報・操作を提供する Provider コンポーネント。

- **主な状態**
  - `user`: ログインユーザー情報（`/api/auth/me/` のレスポンス）。
  - `loading`: 認証状態ロード中かどうか。

- **初期化処理**
  - マウント時に
    1. `/api/auth/csrf/` で CSRF Cookie を確保。
    2. `/api/auth/me/` を叩いてサーバ側セッションを確認。
       - 成功時: `user` をセット。
       - 失敗時: `user = null` として未認証とみなす。

- **提供する関数**
  - `login(username, password, redirectTo = "/")`
    - `/api/auth/login/` を叩いて通常ログイン。
    - 成功後に `/api/auth/me/` を再取得し、`navigate(redirectTo)`。
  - `adminLogin(username, password, redirectTo = "/admin")`
    - `/api/auth/admin/login/` を叩いて管理者ログイン。
    - 成功後に `/api/auth/me/` → `/admin` へ遷移。
  - `logout()`
    - `/api/auth/logout/` を叩き、失敗してもクライアント側では `user = null` にしてトップへ戻す。

- **権限情報**
  - `accountType`:
    - `"admin"` / `"corporate"` / `"general"` のいずれか。
    - 基本はバックエンドから返却される `user.account_type` を優先。
  - `capabilities`:
    - 例: `["bookmark", "register", "event:create"]`
    - バックエンドから `user.capabilities` を受け取り、なければ `accountType` に応じて推定。
  - `isAuthenticated`, `isAdmin`, `isCorporate` などのフラグを Provider が計算して渡す。

#### `useAuth.jsx`

- `useContext(AuthContext)` をラップしたカスタムフック。
- Provider 外から呼び出された場合はエラーを投げ、誤用に気づけるようにしている。

---

### 2-7. レイアウト（`src/layout`）

#### `MainLayout.jsx`

- **構成**
  - 上部に `<Header />`
  - 中央に `children`（`max-w-7xl` 幅のメインカラム）
  - 下部に `<Footer />`
- すべてのページは `App.jsx` でこの Layout に包まれてレンダリングされる。

#### `ArticleLayout.jsx`

- SEO テスト用サンプルレイアウト。
- `useParams()` の `id` から `SeoTest.json` 内の記事を見つけ、`Seo` コンポーネントで `<head>` を設定しつつ本文を表示。

---

### 2-8. ページ（`src/pages`）

#### admin

- **`AdminLogin.jsx`**
  - 管理者ログイン画面。
  - フォーム送信時に `useAuth().adminLogin` を呼び、成功すると `/admin` へ遷移。
  - 失敗時は共通のエラーメッセージを表示。

- **`AdminDashboard.jsx`**
  - 管理用ダッシュボード。
  - 主な機能:
    - ユーザーの企業アカウント付与/解除（`/api/auth/admin/users/corporate/`）
      - `identifier_type`（`username`/`email`/`id`）と `identifier` で対象ユーザーを指定。
      - `action` = `"add"` or `"remove"`。
      - 任意の `memo` はロール変更ログとユーザーメモに保存。
    - 単一ユーザーメモの表示・編集
      - `GET /api/auth/admin/users/notes/`
      - `POST /api/auth/admin/users/notes/`
      - 1ユーザーにつき 1 メモ（`UserNote`）を upsert。
    - 最近更新されたメモ一覧
      - `GET /api/auth/admin/users/notes/recent/?limit=20`
  - UI は `Accordion` コンポーネントで区切られており、セクションごとにフォームを分離。

#### auth

- **`Sign-in.jsx`**
  - 通常ログイン画面。
  - `AuthProvider.login` を呼び出し、成功時は `/` へ遷移。
  - 「パスワードをお忘れですか？」リンクから `/password-reset` へ導線。

- **`Sign-up.jsx`**
  - 新規ユーザー登録画面。
  - `password` と `passwordConfirm` の一致チェックあり。
  - 成功時は `/signup-re` へ遷移。

- **`Sign-up-re.jsx`**
  - サインアップ完了画面。
  - 「ログインへ」「トップへ戻る」のボタンを表示。

- **`PasswordResetRequest.jsx`**
  - パスワードリセット要求画面。
  - メールアドレスを入力し `/api/auth/password-reset/` を叩く。
  - 実際のメール送信は開発環境では Django ログに URL を出す実装を想定。

- **`PasswordResetConfirm.jsx`**
  - パスワードリセット確定画面。
  - `?uid=...&token=...` のクエリパラメータを URL から取得し、新しいパスワードとともに `/api/auth/password-reset-confirm/` へ送信。
  - 成功時は成功メッセージとログイン画面へのリンクを表示。

#### event

- **`EventListPage.jsx`**
  - 公開イベント一覧ページ（カード表示）。
  - バックエンド:
    - `GET /api/events/?sort=latest|popular|pickup&page=1&page_size=18&tag=xxx&q=keyword`
  - ソート / 検索 / タグ フィルタなどを UI 側で指定し、API に渡す。

- **`EventDetailPage.jsx`**
  - イベント詳細ページ。
  - `GET /api/events/<id>/` を呼び出してイベント情報を取得。
  - 取得データ:
    - `title`, `body_markdown`, `main_image`, `organizer_username`,
      `recurrence_kind`, `tags`, `occurrences[]`, `created_at`, `updated_at` など。
  - `ReactMarkdown + remark-gfm` で本文をレンダリング。
  - `occurrences` が存在すれば、開催予定のリストを表示し、キャンセル (`is_canceled`) の回には注意書きを出す。
  - 投稿日と更新日が異なる場合は両方表示。

- **`EventCreatePage.jsx`**
  - イベント作成画面（企業アカウント / 管理者のみアクセス可能）。
  - ルート: `/events/new`（`EventCreatorRoutes` でガード）。
  - 対応するバックエンド:
    - `POST /api/events/create/` へフォーム内容を送信。
  - recurrence_kind に応じた 3 パターンの入力:
    1. `single`（単発）
       - `single_start_at` / `single_end_at` を datetime-local で入力。
    2. `multi_dates`（複数日）
       - `occurrences[]` として start/end の行を複数入力（行追加/削除可能）。
    3. `simple_weekly`（繰り返し）
       - `pattern_type`: `"weekly"` / `"monthly_by_week"`
       - `weekday_list`: `MO`〜`SU` から複数選択。
       - `week_of_month_list`: 第 1〜5 週の組み合わせ（`monthly_by_week` のときのみ）。
       - `start_time` / `end_time`: 1 日の開催時間。
       - `end_date`: 繰り返し終了日（バックエンド側で今月＋来月分を生成）。
  - `tags` はカンマ区切りの文字列をフロントで配列に分割して送信。
  - 本文は Markdown 入力エリア + リアルタイムプレビュー。

- **`EventEditPage.jsx`**
  - イベント編集画面（主催者本人のみ）。
  - バックエンド: `PATCH /api/events/<id>/edit/`
  - 編集可能な項目:
    - `title`, `body_markdown`, `main_image`, `is_published`, `tags_input`（タグ名配列）
  - 開催パターンや日付（occurrence）はバックエンド仕様上編集不可。

#### main

- **`Home.jsx`**
  - トップページ。
  - テスト用に `/test` のコンテンツ (`Test` コンポーネント) をそのまま埋め込んでいる。

- **`About.jsx`**
  - サービスの説明ページ。
  - 将来的にサービスの目的・特徴などを記述する想定。

- **`Contact.jsx`**
  - お問い合わせページ。
  - Google フォームを `iframe` で埋め込み。

- **`Test.jsx`**
  - ドキュメントビューアページ。
  - `Accordion` コンポーネントで public 配下の Markdown を読み込む。
    - 「フォルダの分類について」→ `/file_management.md`
    - 「API Reference」→ `/API_REFERENCE_auth.md`
    - 「Gitルール」→ `/Git_Management.md`

#### status

- **`StatusPage.jsx`**
  - 4xx/5xx のステータスページ共通レイアウト。
  - `statusCode`, `title`, `description`, `showHome`, `showBack` などを受け取り、
    メッセージとボタン（トップへ戻る / 1 つ前に戻る）を表示。

- **`NotFoundPage.jsx`**
  - 404 ページ。
  - 追加で「お問い合わせ」へのリンクを表示。

- **`ForbiddenPage.jsx`**
  - 403 ページ。
  - 権限が無い場合に表示。

- **`ErrorPage.jsx`**
  - 500 相当のエラー時に表示する汎用ページ。

---

### 2-9. ルーティング（`src/routes`）

#### `MainRoutes.jsx`

- 画面ルーティングの集中管理。
- 主なパス:
  - 公開
    - `/` → `Home`
    - `/about` → `About`
    - `/contact` → `Contact`
    - `/test` → `Test`
    - `/events` → `EventListPage`
    - `/events/:id` → `EventDetailPage`
  - 認証
    - `/login` → `SignIn`
    - `/signup` → `SignUp`
    - `/signup-re` → `SignUpRe`
    - `/password-reset` → `PasswordResetRequest`
    - `/reset-password` → `PasswordResetConfirm`
  - 管理者
    - `/admin-login` → `AdminLogin`（誰でもアクセス可）
    - `/admin` → `AdminDashboard`（`AdminRoute` で `isAdmin` のみ許可）
  - イベント作成/編集（企業アカウント or 管理者のみ）
    - `/events/new` → `EventCreatePage`
    - `/events/:id/edit` → `EventEditPage`
    - これらは `EventCreatorRoute` で `isCorporate` フラグによりガード。
  - 404
    - それ以外は全て `NotFoundPage`。

#### `AdminRoutes.jsx`

- 管理者専用のルートガード。
- `useAuth()` で
  - `loading` 中は何も描画しない。
  - 未ログインの場合は `/admin-login` へリダイレクト。
  - ログイン済みでも `isAdmin` でなければ `/` にリダイレクト。
- `MainRoutes` で `<Route element={<AdminRoute />}>` と組み合わせて使用。

#### `EventCreatorRoutes.jsx`

- 企業アカウント (`corporate`) および管理者専用のルートガード。
- `useAuth()` の `isCorporate` フラグを参照。
- それ以外のユーザーがアクセスした場合は `/` にリダイレクト。

---

### 2-10. ルートファイル

#### `src/App.jsx`

- アプリケーションのエントリコンポーネント。
- 構成:
  1. `<HelmetProvider>`（`react-helmet-async` 用）
  2. `<Router>`（`BrowserRouter`）
  3. `<AuthProvider>`（認証コンテキスト）
  4. `<Routes>` の中で `path="/*"` を `MainLayout` + `MainRoutes` でラップ。

- **注意**
  - アプリ全体の骨格を定義しているため、頻繁に構造を変えない。
  - ルートやページの追加は原則 `MainRoutes.jsx` 側で行う。

#### `src/main.jsx`

- `createRoot(document.getElementById("root"))` から `App` をレンダリングするのみ。
- グローバル CSS (`./assets/index.css`) の読み込みもここで行う。

---

### 2-11. 設定ファイル

- **`vite.config.js`**
  - プラグイン: `@tailwindcss/vite`, `@vitejs/plugin-react`
  - エイリアス: `@` → `./src`
  - `dev` サーバの proxy:
    - `/api` → `http://127.0.0.1:8000`

- **`package.json`**
  - 主な依存:
    - React / React DOM
    - react-router-dom
    - axios
    - react-helmet-async
    - react-markdown / remark-gfm
    - tailwindcss / @tailwindcss/typography / tw-animate-css
    - shadcn/ui 関連（`class-variance-authority`, `tailwind-merge`, `lucide-react` 等）

- **`jsconfig.json`**
  - `@/*` → `src/*` のパスエイリアスを定義。

- **`components.json`**
  - shadcn/ui の設定ファイル。
  - CSS のパス（`src/assets/index.css`）やスタイルプリセットを記述。

---

## 3. 運用ルール・メモ

1. **認証 / API 通信**
   - バックエンド API を叩く際は必ず `src/api/client.js`（`api` インスタンス）を経由し、CSRF／Cookie 周りを統一する。

2. **ルーティング / 権限**
   - ページの追加や URL パスの変更は `src/routes/MainRoutes.jsx` を起点に行う。
   - ロールベースのアクセス制御は `AdminRoutes.jsx` / `EventCreatorRoutes.jsx` で実装する。

3. **ドキュメント**
   - プロジェクトルールや API 仕様などの Markdown は `public/` に置き、`/test` ページの Accordion 経由で参照する。
   - 開発メンバー向けの説明はできるだけここ（`file_management.md`）と `Git_Management.md` に集約する。

4. **命名規約 / コーディングスタイル**
   - 変数・関数の命名は Qiita 記事の規約に従う。
   - レイアウトや余白、色などは Tailwind クラスで記述し、`index.css` のトークンと整合性をとる。