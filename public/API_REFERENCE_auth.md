# API リファレンス（現状仕様）

このドキュメントは、現在の Django 実装（`React-backend`）に基づく API 仕様書です。  
URL はすべて「バックエンドのベースパス + `path()`」の組み合わせを前提にしています。

- 認証系: `/api/auth/`
- 共通 API サンプル: `/api/`
- イベント系: `/api/events/`

---

## 1. 認証・アカウント API（`apps.auth`）

### 1-1. CSRF トークン取得

- **URL**: `GET /api/auth/csrf/`
- **認証**: 不要
- **説明**: CSRF Cookie (`csrftoken`) をブラウザにセットするだけのエンドポイント。  
  フロントの初期化時に必ず叩いてください。

- **リクエストボディ**: なし
- **レスポンス**

```jsonc
// 204 No Content（ボディなし）
```

---

### 1-2. 通常ログイン

- **URL**: `POST /api/auth/login/`
- **認証**: 不要
- **説明**: 一般ユーザー / 企業アカウントのログイン。`is_superuser` はここからログインできません。

- **リクエスト例**

```json
{
  "username": "user01",
  "password": "password123"
}
```

- **レスポンス（成功 200）**

```json
{
  "user": {
    "id": 1,
    "username": "user01",
    "email": "user01@example.com",
    "is_superuser": false,
    "groups": ["corporate"],
    "account_type": "corporate",             // "admin" | "corporate" | "general"
    "capabilities": ["bookmark","register","event:create"]
  }
}
```

- **レスポンス（失敗 400）**

```json
{
  "detail": "ユーザー名またはパスワードが不正です。"
}
```

---

### 1-3. 管理者ログイン

- **URL**: `POST /api/auth/admin/login/`
- **認証**: 不要
- **説明**: 管理者（`is_superuser=True`）専用ログイン。

- **リクエスト例**

```json
{
  "username": "admin",
  "password": "password123"
}
```

- **レスポンス（成功 200）**

```json
{
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "is_superuser": true,
    "groups": [],
    "account_type": "admin",
    "capabilities": ["bookmark","register","event:create"]
  }
}
```

- **レスポンス（失敗 400）**

```json
{
  "detail": "ユーザー名またはパスワードが不正です。"
}
```

---

### 1-4. ログアウト

- **URL**: `POST /api/auth/logout/`
- **認証**: 必要（ログイン中）
- **説明**: セッションを破棄。

- **リクエストボディ**: なし
- **レスポンス（成功 200）**

```json
{ "detail": "logged out" }
```

---

### 1-5. ログインユーザー情報取得

- **URL**: `GET /api/auth/me/`
- **認証**: 必要
- **説明**: 現在ログインしているユーザー情報を返す。

- **レスポンス（成功 200）**

```json
{
  "user": {
    "id": 1,
    "username": "user01",
    "email": "user01@example.com",
    "is_superuser": false,
    "groups": ["corporate"],
    "account_type": "corporate",
    "capabilities": ["bookmark","register","event:create"]
  }
}
```

---

### 1-6. サインアップ（ユーザー登録）

- **URL**: `POST /api/auth/signup/`
- **認証**: 不要
- **説明**: 新規ユーザー作成。作成後は自動ログインされません（別途 `/login/` が必要）。

- **リクエスト例**

```json
{
  "username": "user01",
  "email": "user01@example.com",
  "password": "Password123"
}
```

- **レスポンス（成功 201）**

```json
{
  "detail": "アカウントを作成しました。ログインしてください。",
  "user": {
    "id": 1,
    "username": "user01",
    "email": "user01@example.com"
  }
}
```

- **バリデーションエラー例（400）**

```json
{ "detail": "このユーザー名は既に使用されています。" }

{
  "detail": [
    "このパスワードは短すぎます。最低 8 文字以上必要です。",
    "パスワードは英字と数字の両方を含めてください。"
  ]
}
```

---

### 1-7. パスワードリセット要求

- **URL**: `POST /api/auth/password-reset/`
- **認証**: 不要
- **説明**: パスワードリセットメール送信。メールアドレスが存在するかどうかは常に伏せられる。

- **リクエスト例**

```json
{ "email": "user01@example.com" }
```

- **レスポンス（成功 200 / メールの有無に関わらず）**

```json
{
  "detail": "パスワードリセットメールを送信しました（存在する場合）。"
}
```

---

### 1-8. パスワードリセット確定

- **URL**: `POST /api/auth/password-reset-confirm/`
- **認証**: 不要
- **説明**: リセットメールの URL から渡される `uid` / `token` と新パスワードを受け取り、実際に変更を行う。

- **リクエスト例**

```json
{
  "uid": "Mg",                     // urlsafe_base64 でエンコードされた user.id
  "token": "set-password-token",
  "new_password": "NewPassword123"
}
```

- **レスポンス（成功 200）**

```json
{ "detail": "パスワードを更新しました。" }
```

- **エラー（400）**

```json
{ "detail": "トークンが不正または期限切れです。" }

{
  "detail": [
    "このパスワードは短すぎます。最低 8 文字以上必要です。",
    "パスワードは英字と数字の両方を含めてください。"
  ]
}
```

---

## 2. 管理者用 API（`apps.auth`）

### 2-1. 企業フラグ付与 / 解除

- **URL**: `POST /api/auth/admin/users/corporate/`
- **認証**: 必要（`is_superuser` のみ）
- **説明**: 対象ユーザーを `corporate` グループに追加／解除し、監査ログと管理メモを記録。

- **リクエスト例**

```json
{
  "identifier_type": "username",          // "username" | "email" | "id"
  "identifier": "user01",
  "action": "add",                        // "add" or "remove"
  "memo": "企業アカウントとして登録"
}
```

- **レスポンス（成功 200）**

```json
{
  "detail": "corporate に追加しました。",
  "id": 2,
  "username": "user01",
  "email": "user01@example.com",
  "groups": ["corporate"],
  "account_type": "corporate",
  "log_id": 10
}
```

- **エラー例**

```json
{ "detail": "identifier を指定してください。" }
{ "detail": "identifier_type は username/email/id のいずれかです。" }
{ "detail": "action は add または remove です。" }
{ "detail": "対象ユーザーが見つかりません。" }   // 404
```

---

### 2-2. 管理メモ（単一メモ）の取得 / 作成・更新

#### 2-2-1. 単一メモ取得

- **URL**: `GET /api/auth/admin/users/notes/`
- **認証**: 必要（`is_superuser`）
- **説明**: 指定ユーザーに紐づく単一メモ（`UserNote`）を取得。存在しなければ `note: null`。

- **クエリパラメータ**

いずれかの組み合わせ:

```text
?identifier_type=id&identifier=2
?identifier_type=email&identifier=user01@example.com
?identifier_type=username&identifier=user01
```

後方互換（旧仕様）:

```text
?user_id=2
?username=user01
```

- **レスポンス例（成功 200）**

```json
{
  "user": {
    "id": 2,
    "username": "user01",
    "email": "user01@example.com"
  },
  "note": {
    "id": 5,
    "user": 2,
    "created_by": 1,
    "content": "問い合わせ対応履歴メモ",
    "category": "support",      // "general" | "role_change" | "risk" | "support"
    "is_private": true,
    "created_at": "2025-11-10T02:00:00Z",
    "updated_at": "2025-11-10T02:30:00Z",
    "user_username": "user01",
    "user_email": "user01@example.com",
    "created_by_username": "admin"
  }
}
```

- メモが存在しない場合:

```json
{
  "user": {
    "id": 2,
    "username": "user01",
    "email": "user01@example.com"
  },
  "note": null
}
```

---

#### 2-2-2. 単一メモの作成・更新（アップサート）

- **URL**: `POST /api/auth/admin/users/notes/`
- **認証**: 必要（`is_superuser`）
- **説明**: 管理者によるユーザー単一メモの作成／更新。

- **リクエスト例**

```json
{
  "identifier_type": "id",
  "identifier": "2",
  "content": "KYC の確認完了。今後は通常対応。",
  "category": "general"   // 任意。無効値の場合は "general" 扱い
}
```

- **レスポンス（新規作成 201）**

```json
{
  "detail": "メモを作成しました。",
  "note": {
    "id": 6,
    "user": 2,
    "created_by": 1,
    "content": "KYC の確認完了。今後は通常対応。",
    "category": "general",
    "is_private": true,
    "created_at": "2025-11-10T03:00:00Z",
    "updated_at": "2025-11-10T03:00:00Z",
    "user_username": "user01",
    "user_email": "user01@example.com",
    "created_by_username": "admin"
  }
}
```

- **レスポンス（更新 200）**

```json
{
  "detail": "メモを更新しました。",
  "note": {
    "...": "略"
  }
}
```

- **エラー例**

```json
{ "detail": "identifier_type と identifier は必須です。" }
{ "detail": "content は必須です。" }
{ "detail": "対象ユーザーが見つかりません。" }
```

---

### 2-3. 最近のメモ一覧

- **URL**: `GET /api/auth/admin/users/notes/recent/`
- **認証**: 必要（`is_superuser`）
- **説明**: 最新の更新日時順で単一メモを一覧取得。

- **クエリパラメータ**

```text
?limit=50   // 1〜200 の範囲。デフォルト 50
```

- **レスポンス例**

```json
{
  "count": 2,
  "notes": [
    {
      "id": 6,
      "user": 2,
      "created_by": 1,
      "content": "KYC の確認完了。今後は通常対応。",
      "category": "general",
      "is_private": true,
      "created_at": "2025-11-10T03:00:00Z",
      "updated_at": "2025-11-10T03:10:00Z",
      "user_username": "user01",
      "user_email": "user01@example.com",
      "created_by_username": "admin"
    },
    {
      "...": "略"
    }
  ]
}
```

---

### 2-4. 役割変更ログ一覧

- **URL**: `GET /api/auth/admin/users/role-logs/`
- **認証**: 必要（`is_superuser`）
- **説明**: 特定ユーザーの役割変更履歴（一般 / 企業 / 管理者）を取得。

- **クエリパラメータ（いずれか必須）**

```text
?user_id=2
?username=user01
```

- **レスポンス例**

```json
{
  "logs": [
    {
      "id": 10,
      "target_user": 2,
      "actor": 1,
      "from_role": "general",
      "to_role": "corporate",
      "memo": "企業アカウントとして登録",
      "source": "admin_api",
      "ip_address": "203.0.113.1",
      "created_at": "2025-11-10T02:00:00Z",
      "target_username": "user01",
      "actor_username": "admin"
    }
  ],
  "user": {
    "id": 2,
    "username": "user01"
  }
}
```

---

## 3. 共通 API サンプル（`apps.api`）

### 3-1. 企業 / 管理者専用 ping

- **URL**: `GET /api/corp/ping/`
- **認証**: 必要（`is_superuser` または `corporate` グループ所属）
- **説明**: 権限確認用のサンプルエンドポイント。

- **レスポンス（成功 200）**

```json
{ "detail": "corporate ok" }
```

---

## 4. イベント API（`apps.event`）

### 4-1. イベント作成（企業 or 管理者）

- **URL**: `POST /api/events/create/`
- **認証**: 必要（`IsCorporateOrAdmin`）
- **説明**: イベント本体と、初期の開催日時（occurrence）を一括作成。

- **共通フィールド**

```jsonc
{
  "title": "イベントタイトル",
  "body_markdown": "# 見出し\n本文Markdown",
  "main_image": null,                 // ファイルアップロード時は multipart/form-data
  "recurrence_kind": "single",        // "single" | "multi_dates" | "simple_weekly"
  "tags": ["Python", "Django"]
}
```

#### 単発イベント (`recurrence_kind = "single"`)

- **追加フィールド**

```json
{
  "single_start_at": "2025-12-01T10:00:00Z",
  "single_end_at": "2025-12-01T12:00:00Z"
}
```

#### 複数日 / 飛び飛び (`recurrence_kind = "multi_dates"`)

```json
{
  "recurrence_kind": "multi_dates",
  "occurrences": [
    { "start_at": "2025-12-01T10:00:00Z", "end_at": "2025-12-01T12:00:00Z" },
    { "start_at": "2025-12-03T10:00:00Z", "end_at": "2025-12-03T12:00:00Z" }
  ]
}
```

#### simple_weekly（繰り返し） (`recurrence_kind = "simple_weekly"`)

```json
{
  "recurrence_kind": "simple_weekly",
  "simple_recurrence": {
    "pattern_type": "weekly",            // "weekly" | "monthly_by_week"
    "weekday_list": ["SA", "SU"],        // "MO","TU","WE","TH","FR","SA","SU"
    "start_time": "12:00",
    "end_time": "20:00",
    "end_date": "2025-12-31",            // この日まで
    "week_of_month_list": [2]            // pattern_type=monthly_by_week のとき必須 (1〜5)
  }
}
```

- **レスポンス（成功 201）**

`EventDetailSerializer` による詳細 JSON:

```jsonc
{
  "id": 1,
  "title": "イベントタイトル",
  "slug": "ibento-taitoru",
  "body_markdown": "# 見出し\n本文Markdown",
  "main_image": "/media/events/main/xxx.jpg",
  "organizer": 1,
  "organizer_username": "corp_user",
  "recurrence_kind": "single",
  "simple_recurrence_config": null,     // simple_weekly の場合は設定 JSON
  "recurrence_end_date": null,          // simple_weekly の場合は end_date が入る
  "is_published": false,
  "tags": [
    { "id": 1, "name": "Python", "slug": "python" }
  ],
  "occurrences": [
    {
      "id": 10,
      "start_at": "2025-12-01T10:00:00Z",
      "end_at": "2025-12-01T12:00:00Z",
      "is_all_day": false,
      "sequence_index": 0,
      "is_manual": true,
      "is_canceled": false,
      "comment_open_start": "2025-12-01T09:00:00Z",
      "comment_open_end": "2025-12-01T14:59:00Z"
    }
  ],
  "created_at": "2025-11-18T00:00:00Z",
  "updated_at": "2025-11-18T00:00:00Z"
}
```

---

### 4-2. イベント一覧（カード表示用）

- **URL**: `GET /api/events/`
- **認証**: 不要
- **説明**: 公開済みイベント（`is_published=True`）の一覧。カード用の軽量情報を返す。

- **クエリパラメータ**

```text
sort=latest|popular|pickup    // 省略時 latest
page=1                        // 1 以上
page_size=18                  // 1〜50
tag=python                    // タグ名 or slug
q=keyword                     // タイトル or 本文の部分一致
```

- **ソート仕様**
  - `latest`: `created_at` の降順
  - `popular`: 直近 7 日間の PV 合計（`EventPageView`）の降順 → 同率は `created_at` 降順
  - `pickup`: 直近のイベントから最大 200 件取得し、Python 側でランダムシャッフル

- **レスポンス例**

```json
{
  "count": 120,
  "page": 1,
  "page_size": 18,
  "results": [
    {
      "id": 1,
      "title": "イベントタイトル",
      "slug": "ibento-taitoru",
      "main_image": "/media/events/main/xxx.jpg",
      "author": {
        "id": 3,
        "username": "corp_user",
        "profile_image": null
      },
      "recurrence_kind": "single",
      "is_published": true,
      "created_at": "2025-11-18T00:00:00Z",
      "updated_at": "2025-11-18T00:00:00Z",
      "next_occurrence": {
        "id": 10,
        "start_at": "2025-12-01T10:00:00Z",
        "end_at": "2025-12-01T12:00:00Z",
        "comment_open_start": "2025-12-01T09:00:00Z",
        "comment_open_end": "2025-12-01T23:59:00Z"
      }
    }
  ]
}
```

---

### 4-3. イベント詳細

- **URL**: `GET /api/events/<id>/`
- **認証**: 不要
- **説明**: 公開済みイベントの詳細を取得。アクセスすると日次 PV がカウントアップされます（同一セッションかつ同日内の再アクセスはカウントしない）。

- **レスポンス例**

`EventDetailSerializer` と同じ形式（4-1 のレスポンス参照）。  
PV カウントはセッションキー `viewed_event_<id>_<YYYY-MM-DD>` を使って 1 日 1 カウントに抑制。

---

### 4-4. イベント編集（本文・画像・公開フラグ・タグ）

- **URL**: `PATCH /api/events/<id>/edit/`
- **認証**: 必要（イベント `organizer` 本人のみ）
- **説明**: タイトル / 本文 / メイン画像 / `is_published` / タグのみ編集可。開催パターンや occurrence の日付は編集不可。

- **リクエスト例**

```json
{
  "title": "タイトル修正",
  "body_markdown": "本文修正",
  "is_published": true,
  "tags_input": ["Python", "勉強会"]
}
```

- **レスポンス（成功 200）**

```json
{
  "title": "タイトル修正",
  "body_markdown": "本文修正",
  "main_image": "/media/events/main/xxx.jpg",
  "is_published": true,
  "tags": [
    { "id": 1, "name": "Python", "slug": "python" },
    { "id": 2, "name": "勉強会", "slug": "benkyokai" }
  ]
}
```

- **備考**
  - `tags_input` を送らなかった場合、タグは変更されません。
  - `PUT` も利用できますが、実務では `PATCH` 推奨。

---

### 4-5. イベント削除

- **URL**: `DELETE /api/events/<id>/delete/`
- **認証**: 必要（イベント `organizer` または `is_superuser`）
- **説明**: イベントと紐づく occurrences, page_views を削除。

- **レスポンス（成功 204）**

```json
// ボディなし
```

---

### 4-6. 公開 / 非公開 切り替え

- **URL**: `PATCH /api/events/<id>/publish/`
- **認証**: 必要（イベント `organizer` 本人のみ）
- **説明**: `is_published` をトグルまたは明示的に更新する。

- **リクエスト例**

```json
{
  "is_published": true
}
```

- **レスポンス（成功 200）**

```json
{
  "is_published": true
}
```

---

## 5. バッチ・管理コマンド（参考）

API ではありませんが、イベント機能に関係する管理コマンドの仕様メモです。

### 5-1. simple_weekly 用 occurrence 生成

- **コマンド**: `python manage.py generate_event_occurrences`
- **説明**:
  - `recurrence_kind = "simple_weekly"` かつ `is_published=True` のイベントについて、
    - 「今月 + 来月」の範囲（`month_range_for_now()` = 今月1日〜再来月1日）で occurrence を自動生成。
    - 既に存在する occurrence の最大 `start_at` 以降だけを生成して重複を防ぐ。
    - 新規作成後に `compute_comment_open_windows_for_event` を呼び出し、コメント開放期間を再計算。

---

この API リファレンスは現在のコードベース（`apps/auth`, `apps/api`, `apps/event`）に対応しています。  
エンドポイントやレスポンス形式を変更した場合は、このファイルも必ず更新してください。