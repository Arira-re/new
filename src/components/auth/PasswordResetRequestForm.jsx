import { useState } from "react";
import api from "../../api/client";
import FormError from "./FormError.jsx";

export default function PasswordResetRequestForm() {
    const [email, setEmail] = useState("");
    const [msg, setMsg] = useState(null);
    const [err, setErr] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const onSubmit = async (e) => {
        e.preventDefault();
        setMsg(null);
        setErr(null);
        setSubmitting(true);
        try {
            const { data } = await api.post("/api/auth/password-reset/", { email });
            setMsg(
                data.detail ||
                "パスワードリセットメールを送信しました（存在する場合）。"
            );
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

    return (
        <>
            <form onSubmit={onSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm/6 font-medium text-gray-900">
                        Email address
                    </label>
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-2 block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 outline-gray-300 focus:outline-2 focus:outline-indigo-600"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                        登録済みのメールアドレスを入力してください。
                    </p>
                </div>

                <FormError message={err} />

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-md bg-indigo-600 px-3 py-1.5 text-sm/6 font-semibold text-white disabled:opacity-50 hover:bg-indigo-500"
                >
                    {submitting ? "送信中..." : "メールを送信"}
                </button>
            </form>

            {msg && (
                <div className="mt-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800 whitespace-pre-line">
                    {msg}
                </div>
            )}

            <p className="mt-4 text-xs text-gray-500">
                実際のメール送信を行わない開発環境では、Django のログにリセット用 URL が出力されます。
            </p>
        </>
    );
}