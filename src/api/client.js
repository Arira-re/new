// axios クライアント（同一オリジン前提）
// - withCredentials: セッション Cookie を送受信
// - CSRF: Django の既定名（csrftoken / X-CSRFToken）を使用
import axios from "axios";

const api = axios.create({
    baseURL: "/",          // same-origin：相対パスで API を叩く
    withCredentials: true, // Cookie（sessionid など）を送受信
});

// CSRF クッキー/ヘッダ名（Django 既定）
api.defaults.xsrfCookieName = "csrftoken";
api.defaults.xsrfHeaderName = "X-CSRFToken";

// 重要: 変異系リクエストで必ず X-CSRFToken を送る（axios の自動設定が外れる環境対策）
// 追加のライブラリなしで document.cookie から csrftoken を抽出
api.interceptors.request.use((config) => {
    const m = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    const csrftoken = m ? decodeURIComponent(m[1]) : null;
    if (csrftoken) {
        // すでに明示指定がない場合のみ上書き
        if (!config.headers) config.headers = {};
        if (!config.headers["X-CSRFToken"]) {
            config.headers["X-CSRFToken"] = csrftoken;
        }
    }
    return config;
});

export default api;