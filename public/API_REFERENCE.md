# API リファレンス（現状まとめ）

このドキュメントはこれまでに作成した認証 / 管理者向け API 群の一覧と仕様（エンドポイント、パラメータ、レスポンス例、権限、注意点）を機能ごとにまとめたものです。フロント実装や運用で必要な補足（CSRF / Cookie / rate-limit の扱いなど）も記載しています。

---

## 共通事項
- ベースパス（想定）: `/api/auth/`
- 認証方式: Django セッション認証（ブラウザ Cookie: `sessionid` を利用）
  - フロントは `axios` 等で `withCredentials: true` を付けること
- CSRF:
  - GET `/api/auth/csrf/` で CSRF cookie を取得しておくこと（開発環境では省略できる場合あり）
  - POST 系リクエスト時にはヘッダ `X-CSRFToken` に Cookie の値を入れる（axios のインターセプタ等で自動化推奨）
- 日時はサーバ側は UTC 保存 → フロントで `Asia/Tokyo` に変換して表示するのが想定
- レート制限:
  - `throttle_scope = "login"`（ログイン）
  - `throttle_scope = "password_reset"`（パスワードリセット要求）
  - 設定は `REST_FRAMEWORK` の `DEFAULT_THROTTLE_RATES` で調整

---

## ユーザー情報返信形式（共通 payload）
- 多くのエンドポイントが返す `user` オブジェクトの形式:
```json
{
  "id": 1,
  "username": "alice",
  "email": "alice@example.com",
  "is_superuser": false,
  "groups": ["corporate"],
  "account_type": "corporate",        // "admin" | "corporate" | "general"
  "capabilities": ["bookmark","register","event:create"]
}
```
- `account_type` と `capabilities` をフロントで優先的に利用することで権限判定を統一できます。

---

## CSRF
- GET `/api/auth/csrf/`
  - 説明: CSRF cookie を配布する（GET 204 を返す）
  - 権限: AllowAny
  - レスポンス: HTTP 204 No Content
  - 備考: フロント初期化時に呼ぶと安全

使用例（axios）:
```js
await axios.get("/api/auth/csrf/", { withCredentials: true });
```

---

## 通常ログイン（一般ユーザー / 企業ユーザー用）
- POST `/api/auth/login/`
  - 説明: 一般/企業ユーザーのログイン（管理者はここではログイン不可）
  - 権限: AllowAny
  - リクエスト:
    - body: `{ "username": "alice", "password": "..." }`
    - CSRF 必要（セッション・Cookie 環境）
  - 成功: 200 OK, body: `{ "user": <user payload> }`
  - 失敗: 400 Bad Request, body: `{ "detail": "ユーザー名またはパスワードが不正です。" }`
  - 注意:
    - 認証失敗時も管理者かどうかを漏らさないため、管理者であれば意図的に認証失敗（同じ 400）を返します。

---

## 管理者用ログイン
- POST `/api/auth/admin/login/`
  - 説明: 管理者（superuser）の専用ログインエンドポイント
  - 権限: AllowAny
  - リクエスト:
    - body: `{ "username": "admin", "password": "..." }`
  - 成功: 200 OK, body: `{ "user": <user payload> }`（`is_superuser: true`）
  - 失敗: 400 Bad Request, body: `{ "detail": "ユーザー名またはパスワードが不正です。" }`
  - 注意:
    - 一般ユーザー/企業ユーザーがここからログインしようとしても同じ失敗メッセージが返ります（情報漏洩防止）。

---

## ログアウト
- POST `/api/auth/logout/`
  - 説明: ログアウト（セッション破棄）
  - 権限: IsAuthenticated
  - リクエスト: なし（CSRF 必要）
  - 成功: 200 OK, body: `{ "detail": "logged out" }`

---

## 現在のユーザー情報取得
- GET `/api/auth/me/`
  - 説明: ログイン中ユーザーの情報を返す
  - 権限: IsAuthenticated
  - 成功: 200 OK, body: `{ "user": <user payload> }`
  - 失敗（未認証）: 403 Forbidden（フロントでは未ログイン時に呼ばないか、呼んでも catch して user=null にする）

フロント運用メモ:
- 初期化では session cookie がある場合のみ `/me/` を叩く（未ログインだと 403 が Network に出るので回避推奨）。

---

## サインアップ
- POST `/api/auth/signup/`
  - 説明: 新規アカウント作成
  - 権限: AllowAny
  - リクエスト:
    - body: `{ "username": "...", "email": "...", "password": "..." }`
  - 成功: 201 Created, body: `{ "detail": "...", "user": { id, username, email } }`
  - 失敗: 400 Bad Request, validation エラー（例: 既存 username/email、パスワードポリシー違反）

フロント: 成功時は `/signup-success` 等の簡易完了画面へ遷移させています。

---

## パスワードリセット（要求）
- POST `/api/auth/password-reset/`
  - 説明: パスワードリセットメール送信（存在確認を返さない：常に成功レスポンス）
  - 権限: AllowAny
  - リクエスト:
    - body: `{ "email": "user@example.com" }`
  - 成功: 200 OK, body: `{ "detail": "パスワードリセットメールを送信しました（存在する場合）。" }`
  - 失敗: 400 Bad Request（email 欄未指定）
  - 備考:
    - 実装は Django の `default_token_generator` を使用し、`FRONTEND_BASE_URL` を用いて `reset-password?uid=...&token=...` のURLを作成してメール送信
    - 開発環境ではメールはコンソールに出力される設定が想定
    - Rate-limit（`password_reset` スコープ）を推奨

---

## パスワードリセット（確定）
- POST `/api/auth/password-reset-confirm/`
  - 説明: uid/token と新パスワードを受け取りパスワードを再設定する
  - 権限: AllowAny
  - リクエスト:
    - body: `{ "uid": "<urlsafe_base64>", "token": "<token>", "new_password": "..." }`
  - 成功: 200 OK, body: `{ "detail": "パスワードを更新しました。" }`
  - 失敗: 400 Bad Request（トークン不正/期限切れ/バリデーションエラー）

フロント:
- `reset-password` ページで `uid` と `token` をクエリから読み取り、POST して新パスワードを送信するフローを想定

---

## 管理：ユーザーの企業化（role 操作）
- POST `/api/auth/admin/users/corporate/`
  - 説明: 対象ユーザーを `corporate` グループへ追加/削除し、RoleChangeLog を記録。任意でメモを UserNote に保存する。
  - 権限: IsSuperUser
  - リクエスト:
    - body:
      ```json
      {
        "identifier_type": "username" | "email" | "id",
        "identifier": "alice",
        "action": "add" | "remove",
        "memo": "任意のメモ（監査）"
      }
      ```
  - 成功: 200 OK, body: 現在のユーザー情報 + `log_id` など
  - 失敗: 400 / 404（パラメータ不足／ユーザー未存在）
  - 備考:
    - `RoleChangeLog` を作成して誰がいつどのようにロール変更したかを記録
    - `memo` が渡されれば single UserNote（admin_note）に upsert される（category='role_change'）

---

## 管理：ユーザーメモ（単一） — 取得 / アップサート
- GET `/api/auth/admin/users/notes/`
  - 説明: 対象ユーザーのメモを取得（1ユーザーにつきメモは1件）
  - 権限: IsSuperUser
  - クエリ:
    - `?identifier_type=id|email|username&identifier=...`
    - 互換: `?user_id=` または `?username=` もサポート
  - 成功: 200 OK, body:
    ```json
    {
      "user": { "id": ..., "username": "...", "email": "..." },
      "note": { <UserNoteSerializer の内容> } // note がない場合は null
    }
    ```
  - 失敗: 400 / 404（未指定／ユーザーなし）

- POST `/api/auth/admin/users/notes/`
  - 説明: 対象ユーザーのメモを新規作成または更新（upsert）
  - 権限: IsSuperUser
  - リクエスト:
    - body:
      ```json
      {
        "identifier_type": "id"|"email"|"username",
        "identifier": "...",
        "content": "メモ本文",
        "category": "general" // 任意
      }
      ```
  - 成功:
    - 新規作成: 201 Created, `{ "detail": "メモを作成しました。", "note": { ... } }`
    - 更新: 200 OK, `{ "detail": "メモを更新しました。", "note": { ... } }`
  - 失敗: 400 / 404

- UserNote の主なフィールド（シリアライザが返す）
```json
{
  "id": 12,
  "user": 34,
  "user_username": "alice",
  "user_email": "alice@example.com",
  "created_by": 1,
  "created_by_username": "admin",
  "content": "メモ本文",
  "category": "general",
  "is_private": true,
  "created_at": "2025-11-10T00:00:00Z",
  "updated_at": "2025-11-10T00:10:00Z"
}
```
- 制約: 1ユーザーにつき1件（OneToOne）。既存データが複数ある場合はマイグレーション前に整理が必要。

---

## 管理：最近更新されたメモ一覧
- GET `/api/auth/admin/users/notes/recent/`
  - 説明: 最近追加/更新順にメモを取得（ページングは `limit` パラメータ）
  - 権限: IsSuperUser
  - クエリ:
    - `?limit=20`（デフォルト 50、最大 200）
  - 成功: 200 OK, body:
    ```json
    {
      "count": 20,
      "notes": [ <UserNoteSerializer の配列> ]
    }
    ```

---

## 管理：ロール変更ログ一覧（個別ユーザー）
- GET `/api/auth/admin/users/role-logs/`
  - 説明: 指定ユーザーの RoleChangeLog を取得
  - 権限: IsSuperUser
  - クエリ:
    - `?user_id=...` または `?username=...`（どちらか必須）
  - 成功: 200 OK, body:
    ```json
    {
      "logs": [ /* RoleChangeLogSerializer の配列 */ ],
      "user": { "id":..., "username": "..." }
    }
    ```

RoleChangeLog の主なフィールド（例）:
```json
{
  "id": 5,
  "target_user": 34,
  "target_username": "alice",
  "actor": 1,
  "actor_username": "admin",
  "from_role": "general",
  "to_role": "corporate",
  "memo": "申請ID #123 で承認",
  "source": "admin_api",
  "ip_address": "203.0.113.1",
  "created_at": "2025-11-10T01:23:45Z"
}
```

---

## エラー文言（共通の慣例）
- 認証失敗: `"ユーザー名またはパスワードが不正です。"`（管理者差別化を避けるため）
- リクエスト不正: `400 Bad Request` with `{ "detail": "..." }`
- 対象ユーザーが見つからない: `404 Not Found` with `{ "detail": "対象ユーザーが見つかりません。" }`
- 認可失敗: `403 Forbidden`（IsSuperUser / IsAuthenticated が必要な場合）

---

## フロント（実装）備忘メモ
- axios の基本設定例:
```js
import axios from "axios";

const api = axios.create({
  baseURL: process.env.VITE_API_BASE_URL || "http://localhost:8000/api",
  withCredentials: true, // セッション cookie を含める
});

// CSRF トークンを自動付与するインターセプタ例
api.interceptors.request.use((config) => {
  const csrf = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/)?.[1];
  if (csrf && config.method !== "get") {
    config.headers["X-CSRFToken"] = csrf;
  }
  return config;
});
export default api;
```
- ログインフロー:
  1. 初回ページロードで `/api/auth/csrf/` を呼んで CSRF cookie を取得
  2. ログインフォームは `/api/auth/login/`（一般）または `/api/auth/admin/login/`（管理者）へ POST
  3. 成功後は `/api/auth/me/` で追加の情報を取得（多くのコードは `/me/` の返却をそのまま使う）

---

## マイグレーション / データ移行注意
- `UserNote` を OneToOne に変更すると既存で複数メモがある場合にマイグレーションが失敗します。事前に:
  - 余分なメモを削除するスクリプトを用意する、または
  - マイグレーション時にデータ移行用の `RunPython` を書く
- マイグレーション実行手順（簡易）:
  ```bash
  cd backend
  python manage.py makemigrations custom_auth
  python manage.py migrate
  ```
  - 実行前に `__pycache__` の古いキャッシュが残っていると import 時に衝突することがあるので注意

---

## テスト用 cURL 例
- 通常ログイン（一般ユーザー）
```bash
curl -v -c cookiejar -X POST "http://localhost:8000/api/auth/login/" \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"secret"}'
```
- 管理者ログイン
```bash
curl -v -c cookiejar -X POST "http://localhost:8000/api/auth/admin/login/" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"secret"}'
```
- メモ取得（管理者トークン/セッションを持った Cookie を利用）
```bash
curl -v -b cookiejar "http://localhost:8000/api/auth/admin/users/notes/?identifier_type=email&identifier=alice@example.com"
```

---

## 将来の拡張メモ（設計メモ）
- 権限細分化: `auth_permission` / `auth_group_permissions` / `auth_user_user_permissions` を活かして細かな操作権限を割り当てる（例: `event.publish_event`）
- Organization モデル導入: 企業アカウントが複数ユーザーを持つ組織の場合、Group を拡張して `Organization` + `Membership` モデルに移行する方が拡張性高い
- 監査・アラート: ロール変更や大量のパスワードリセット要求を監視してアラート配信（SIEM 連携、Slack 通知など）

---

必要なら:
- この MD を README やリポジトリ Wiki にそのまま追加するファイルとして出力します（`API_REFERENCE.md`）。その場合は現在のルート構成を教えてください。  
- 各エンドポイントの OpenAPI/Swagger 仕様（YAML）を生成することも可能です。どちらを先に出しますか？