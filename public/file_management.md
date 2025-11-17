# プロジェクト構成（最新）

- 命名規則: 変数・関数などの命名は https://qiita.com/rkonno/items/1b30daf83854fecbb814 を参考
- スタイル: Tailwind CSS 導入済み（src/assets/index.css）
- import エイリアス: @ → src 配下（vite.config.js / jsconfig.json）
- 注意: App.jsx、main.jsx は基本的に編集しないでください

## フォルダの分類
- public: 静的配信。Markdown ドキュメントなど（/file_management.md など）はここに置く
- src/api: フロント側 API クライアント（axios、CSRF 対応）
- src/assets: グローバル CSS（Tailwind 設定やテーマトークン）
- src/contexts: Context API（認証状態や機能をアプリ全体で共有）
- src/layout: 共通レイアウト（Header、Footer、全体 Layout）
- src/pages: 画面（admin/auth/main に区分）
- src/routes: ルーティングとガード（管理者/企業アカウント判定など）
- ルート直下: Vite/Tailwind/ESLint 等の設定ファイル

## 現行ファイルツリー
```
.
├─ public/
│  ├─ file_management.md
│  └─ API_Reference.md（任意。Test で参照）
│
├─ src/
│  ├─ api/
│  │  └─ client.js
│  │
│  ├─ assets/
│  │  └─ index.css
│  │
│  ├─ contexts/
│  │  ├─ AuthContext.jsx
│  │  ├─ AuthProvider.jsx
│  │  └─ useAuth.jsx
│  │
│  ├─ layout/
│  │  ├─ Footer.jsx
│  │  ├─ Header.jsx
│  │  └─ Layout.jsx
│  │
│  ├─ pages/
│  │  ├─ admin/
│  │  │  ├─ AdminDashboard.jsx
│  │  │  └─ AdminLogin.jsx
│  │  │
│  │  ├─ auth/
│  │  │  ├─ PasswordResetConfirm.jsx
│  │  │  ├─ PasswordResetRequest.jsx
│  │  │  ├─ Sign-in.jsx
│  │  │  ├─ Sign-up.jsx
│  │  │  └─ Sign-up-re.jsx
│  │  │
│  │  └─ main/
│  │     ├─ About.jsx
│  │     ├─ Contact.jsx
│  │     ├─ Home.jsx
│  │     └─ Test.jsx
│  │
│  ├─ routes/
│  │  ├─ AdminRoutes.jsx
│  │  ├─ EventCreatorRoutes.jsx
│  │  ├─ MainRoutes.jsx
│  │  └─ ProtectedRoutes.jsx（未使用・コメントアウト）
│  │
│  ├─ App.jsx
│  └─ main.jsx
│
├─ components.json
├─ eslint.config.js
├─ index.html
├─ jsconfig.json
├─ package.json
├─ vite.config.js
└─ （その他 Vite/Tailwind 関連）
```

---

# 各ファイルの仕様と機能

## public
- file_management.md
  - 本ドキュメント。Test 画面（/test）から ReactMarkdown で表示される
- API_Reference.md（任意）
  - API 仕様書を配置する想定。存在すれば /test で表示

## src/api
- client.js
  - axios の共通クライアント
  - same-origin 前提 baseURL="/"
  - withCredentials=true（セッション Cookie 送受信）
  - Django 既定の CSRF 名（csrftoken / X-CSRFToken）を使用
  - リクエスト時に document.cookie から csrftoken を抽出し、X-CSRFToken を補完

## src/assets
- index.css
  - Tailwind 読み込み（@import "tailwindcss";）
  - @tailwindcss/typography, tw-animate-css の組み込み
  - CSS 変数ベースのテーマトークンを定義（:root / .dark）
  - ベースのタイポグラフィ（h1〜p）や .custom-prose を定義

## src/contexts
- AuthContext.jsx
  - createContext(undefined) のみをエクスポート（値は Provider 側で注入）
- AuthProvider.jsx
  - 認証状態管理
    - 初期ロード時: CSRF 初期化 → sessionid Cookie の有無で /api/auth/me/ を条件取得
    - login(username, password): /api/auth/login/ → me 再取得 → リダイレクト
    - adminLogin(username, password): /api/auth/admin/login/ → me 再取得 → /admin へ
    - logout(): /api/auth/logout/（失敗してもクライアント側はログアウト処理）
  - 役割・権限
    - accountType: admin / corporate / general を判定
    - capabilities: bookmark/register/event:create などを付与
  - useNavigate を用いて画面遷移（Provider は Router 配下に配置）
- useAuth.jsx
  - useContext(AuthContext) の薄いラッパー。Provider 外での呼び出しは禁止（エラー）

## src/layout
- Header.jsx
  - ナビゲーション（About/Contact）
  - 認証状態に応じた表示切替
    - 未ログイン: Log in / Admin（モバイル）
    - ログイン済み: プロフィールメニュー（ブックマーク、参加登録、イベント作成[企業/管理者]、ログアウト）
  - モバイルメニュー（ドロワー）・プロフィールメニューの開閉制御（外クリック/Escape 対応）
- Footer.jsx
  - シンプルなコピーライト表示
- Layout.jsx
  - ヘッダー/フッターでページをラップ。メインカラムは max-w-7xl

## src/pages
- admin/AdminLogin.jsx
  - 管理者ログインフォーム（useAuth.adminLogin を呼ぶ）
- admin/AdminDashboard.jsx
  - 管理ツール
    - 企業アカウントの付与/解除（username/email/id 指定、監査メモ）
    - ユーザーメモの表示・編集（id/email/username 指定）
    - 最近更新されたメモ一覧の表示（リロード可能）
  - すべて /api/auth/admin/... エンドポイントに連携
- auth/Sign-in.jsx
  - サインインフォーム（useAuth.login を呼ぶ）
  - パスワードリセット導線あり（/password-reset）
- auth/Sign-up.jsx
  - サインアップフォーム（/api/auth/signup/）
  - パスワード一致チェック、成功で /signup-re へ
- auth/Sign-up-re.jsx
  - サインアップ完了画面（ログイン/トップへの導線）
- auth/PasswordResetRequest.jsx
  - パスワードリセット要求（/api/auth/password-reset/）
  - 開発では Django のログに URL が出力される旨を表示
- auth/PasswordResetConfirm.jsx
  - クエリ(uid, token) + new_password を /api/auth/password-reset-confirm/ に送信
  - 成功時はメッセージとログイン導線を表示
- main/Home.jsx
  - Helmet でタイトル/description 設定。Test へのリンク
- main/About.jsx
  - Helmet でタイトル/description 設定
- main/Contact.jsx
  - Google フォームを iframe 埋め込み
- main/Test.jsx
  - public の Markdown を ReactMarkdown + remark-gfm で表示
  - /file_management.md と /API_Reference.md（存在時）を Accordion で閲覧

## src/routes
- MainRoutes.jsx
  - 画面ルーティング定義
  - パブリック: /, /about, /contact, /test
  - 認証: /login, /signup, /password-reset, /reset-password, /signup-re
  - 管理者:
    - /admin-login はパブリック
    - /admin は AdminRoute（ガード）配下に定義
- AdminRoutes.jsx
  - 管理者ガード
  - 非認証は /admin-login へ、認証済みかつ admin のみ入場許可
- EventCreatorRoutes.jsx
  - 企業アカウント（corporate）または管理者のみ許可
  - まだ MainRoutes では未使用。イベント作成画面を追加する際に利用
- ProtectedRoutes.jsx
  - 未使用の旧コード（コメントアウト状態）

## ルートファイル
- App.jsx
  - HelmetProvider + Router + AuthProvider の構成
  - すべてのページは Layout でラップ
- main.jsx
  - ルートへのマウント、グローバル CSS 読み込み
- vite.config.js
  - プラグイン: tailwindcss, react
  - エイリアス: '@' → './src'
  - dev サーバープロキシ:
    - /api → http://127.0.0.1:8000
    - /admin → http://127.0.0.1:8000
- package.json
  - 主要依存: react, react-router-dom, axios, react-helmet-async, react-markdown, remark-gfm, tailwindcss 等
  - scripts: dev/build/lint/preview
- jsconfig.json
  - パスエイリアス定義（@/* → src/*）
- index.html
  - エントリポイント（/src/main.jsx を読み込み）
- eslint.config.js
  - JS/React Hooks/React Refresh の推奨設定
  - no-unused-vars の軽微なカスタム
- components.json
  - shadcn/ui 設定（スタイル: new-york、CSS: src/assets/index.css、エイリアス）

---

# 運用メモ
- 公開ドキュメントは public 配下に置き、/xxx.md でブラウザから直接参照可能
- 認証/API 通信は必ず src/api/client.js 経由（CSRF/Cookie を自動処理）
- 役割・権限判定（admin/corporate/general）は AuthProvider に集約
- ルーティングのガード（管理者/企業）は routes/*.jsx で実装
- App.jsx、main.jsx はアプリの骨格のため、むやみに編集しないこと