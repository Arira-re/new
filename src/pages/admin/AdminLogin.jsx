import React, { useState } from "react";
import { useAuth } from "@/contexts/auth/useAuth";
import Seo from "../../components/Seo";
export default function AdminLogin() {
    const { adminLogin } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [err, setErr] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const onSubmit = async (e) => {
        e.preventDefault();
        setErr(null);
        setSubmitting(true);
        try {
            await adminLogin(username, password, "/admin");
        } catch (e) {
            const msg = e?.response?.data?.detail || "サインインに失敗しました";
            setErr(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
            <Seo
                title="管理者ログイン"
            />
            <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight text-gray-900">
                    管理者ログイン
                </h2>
            </div>
            <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
                <form onSubmit={onSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="username" className="block text-sm/6 font-medium text-gray-900">Username</label>
                        <input id="username" name="username" type="text" required autoComplete="username"
                            value={username} onChange={(e) => setUsername(e.target.value)}
                            className="mt-2 block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 outline-gray-300 focus:outline-2 focus:outline-indigo-600" />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm/6 font-medium text-gray-900">Password</label>
                        <input id="password" name="password" type="password" required autoComplete="current-password"
                            value={password} onChange={(e) => setPassword(e.target.value)}
                            className="mt-2 block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 outline-gray-300 focus:outline-2 focus:outline-indigo-600" />
                    </div>
                    {err && <p className="text-sm text-red-600">{err}</p>}
                    <button type="submit" disabled={submitting}
                        className="w-full rounded-md bg-indigo-600 px-3 py-1.5 text-sm/6 font-semibold text-white disabled:opacity-50">
                        {submitting ? "Signing in..." : "Sign in"}
                    </button>
                </form>
            </div>
        </div>
    );
}