# フォルダの分類分けについて
- asetts:画像、フォント、css等の静的ファイルの配置
- components:Header、Footerなどの共通レイアウトの配置
- layout:ログイン時、非ログイン時の変更の配置
- pages:Home,About.jsx等の各ページ単位の配置
- utils:関数・定数・共通ロジックの配置
>app.jsx、main.jsxは触らないようにお願いします

ファイル構成のメモ(参考)
```
src/
├── assets/                # 画像・CSSなど
│   ├── images/
│   └── styles/
│       └── global.css
│
├── components/            # 共通UIパーツ（ボタン・フォームなど）
│   ├── Button.jsx
│   ├── EventCard.jsx
│   ├── CommentList.jsx
│   └── Header.jsx
│
├── layouts/               # レイアウト（共通デザイン）
│   ├── AuthLayout.jsx     # ログイン・登録画面用（もしHader,Footerを大きく変更するなら実装する）
│   └── MainLayout.jsx     # 通常ページ用（Header/Footerを呼ぶ）
│
├── pages/                 # ページ単位
│   ├── auth/（分ける必要がある）
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   │
│   └── main/
│       ├── Home.jsx          # イベント一覧
│       ├── EventDetail.jsx   # イベント詳細・コメント表示
│       ├── EventCreate.jsx   # 新規イベント投稿（ログイン時のみ）
│       └── Profile.jsx       # ログインユーザー情報
│
├── routes/                 # ルーティング関連
│   ├── AuthRoutes.jsx        # ログインページ
│   ├── MainRoutes.jsx        # 通常ページ
│   └── ProtectedRoute.jsx    # ログイン必須ページ用
│
├── contexts/               # Context API関連
│   └── AuthContext.jsx       # ユーザー情報・ログイン状態の管理
│
├── services/              # API通信関係（Django RESTとつなぐ想定）
│   ├── api.js
│   ├── eventService.js
│   └── authService.js
│
├── utils/                 # 共通関数・定数
│   └── formatDate.js
│
├── App.jsx
└── main.jsx
```