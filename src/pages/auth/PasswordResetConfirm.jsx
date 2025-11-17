// パスワードリセット確定画面
// - URL クエリ（uid/token）と新しいパスワードを /api/auth/password-reset-confirm/ へ送信
import React, { useEffect, useState } from "react";
import api from "../../api/client";
import Seo from "../../components/Seo";

export default function PasswordResetConfirm() {
    const [uid, setUid] = useState("");
    const [token, setToken] = useState("");
    const [password, setPassword] = useState("");
    const [msg, setMsg] = useState(null);
    const [err, setErr] = useState(null);

    useEffect(() => {
        const sp = new URLSearchParams(window.location.search);
        setUid(sp.get("uid") || "");
        setToken(sp.get("token") || "");
    }, []);

    const onSubmit = async (e) => {
        e.preventDefault();
        setMsg(null); setErr(null);
        try {
            const { data } = await api.post("/api/auth/password-reset-confirm/", { uid, token, new_password: password });
            // メッセージは一度だけセットする
            setMsg(
                <p>
                    {data.detail || "パスワードを更新しました。"}
                    <br />
                    <a href="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">ログイン画面へ</a>
                </p>
            );
        } catch (e) {
            const d = e?.response?.data;
            setErr(Array.isArray(d?.detail) ? d.detail.join(" / ") : (d?.detail ?? "エラーが発生しました"));
        }
    };

    return (
        <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
            <Seo
                title="パスワードリセット確認"
            />
            <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight text-gray-900">
                    新しいパスワードの設定
                </h2>
            </div>
            <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
                <form onSubmit={onSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm/6 font-medium text-gray-900">New password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-2 block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 outline-gray-300 focus:outline-2 focus:outline-indigo-600"
                        />
                    </div>
                    <button type="submit" className="w-full rounded-md bg-indigo-600 px-3 py-1.5 text-sm/6 font-semibold text-white">
                        更新
                    </button>
                </form>
                {msg && <div className="mt-4 text-green-700">{msg}</div>}
                {err && <p className="mt-4 text-red-600">{err}</p>}
            </div>
        </div>
    );
}