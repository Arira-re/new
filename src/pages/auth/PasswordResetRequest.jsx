// パスワードリセット要求画面
// - メールを入力して /api/auth/password-reset/ を叩く
// - 開発では Django のコンソールにリセット URL が出力される
import React, { useState } from "react";
import api from "../../api/client";
import Seo from "../../components/Seo";

export default function PasswordResetRequest() {
    const [email, setEmail] = useState("");
    const [msg, setMsg] = useState(null);

    const onSubmit = async (e) => {
        e.preventDefault();
        setMsg(null);
        await api.post("/api/auth/password-reset/", { email });
        setMsg(<p>パスワードリセットメールを送信しました<br />（メールに実際に送る機能はないです。Djangoのログに生成したURLが表示されるだけです。）</p>);
    };

    return (
        <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
            <Seo
                title="パスワードリセット"
            />
            <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight text-gray-900">
                    パスワードリセット
                </h2>
            </div>
            <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
                <form onSubmit={onSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm/6 font-medium text-gray-900">Email address</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-2 block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 outline-gray-300 focus:outline-2 focus:outline-indigo-600"
                        />
                    </div>
                    <button type="submit" className="w-full rounded-md bg-indigo-600 px-3 py-1.5 text-sm/6 font-semibold text-white">
                        送信
                    </button>
                </form>
                {msg && <div className="mt-4 text-green-700">{msg}</div>}
            </div>
        </div>
    );
}