import { useEffect, useState } from "react";
import api from "../../api/client";
import PasswordField from "./PasswordField.jsx";
import FormError from "./FormError.jsx";

export default function PasswordResetConfirmForm() {
    const [uid, setUid] = useState("");
    const [token, setToken] = useState("");
    const [password, setPassword] = useState("");
    const [msg, setMsg] = useState(null);
    const [err, setErr] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const sp = new URLSearchParams(window.location.search);
        setUid(sp.get("uid") || "");
        setToken(sp.get("token") || "");
    }, []);

    const onSubmit = async (e) => {
        e.preventDefault();
        setMsg(null);
        setErr(null);
        setSubmitting(true);
        try {
            const { data } = await api.post("/api/auth/password-reset-confirm/", {
                uid,
                token,
                new_password: password,
            });
            setMsg(data.detail || "パスワードを更新しました。");
        } catch (e) {
            const d = e?.response?.data;
            const msg =
                Array.isArray(d?.detail) ?
                    d.detail.join(" / ") :
                    d?.detail || "エラーが発生しました";
            setErr(msg);
        } finally {
            setSubmitting(false);
        }
    };

    const disabled = !uid || !token;

    return (
        <>
            <form onSubmit={onSubmit} className="space-y-6">
                <div>
                    <label
                        htmlFor="new-password"
                        className="block text-sm/6 font-medium text-gray-900"
                    >
                        New password
                    </label>
                    <div className="mt-2">
                        <PasswordField
                            id="new-password"
                            name="new_password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                        英字と数字を含む 8 文字以上のパスワードを設定してください。
                    </p>
                </div>

                <FormError message={err} />

                <button
                    type="submit"
                    disabled={submitting || disabled}
                    className="w-full rounded-md bg-indigo-600 px-3 py-1.5 text-sm/6 font-semibold text-white disabled:opacity-50 hover:bg-indigo-500"
                >
                    {submitting ? "更新中..." : "更新"}
                </button>
            </form>

            {msg && (
                <div className="mt-4 rounded-md border border-green-200 bg-green-50 px-3 py-3 text-sm text-green-800">
                    <p>{msg}</p>
                    <p className="mt-2">
                        <a
                            href="/login"
                            className="font-semibold text-indigo-600 hover:text-indigo-500"
                        >
                            ログイン画面へ
                        </a>
                    </p>
                </div>
            )}

            {disabled && (
                <p className="mt-4 text-xs text-red-600">
                    リンクが不正です。メールに記載された URL からアクセスしてください。
                </p>
            )}
        </>
    );
}