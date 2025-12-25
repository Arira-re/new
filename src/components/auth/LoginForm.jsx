import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/useAuth";
import PasswordField from "./PasswordField.jsx";
import FormError from "./FormError.jsx";

export default function LoginForm() {
    const { login } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [err, setErr] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const onSubmit = async (e) => {
        e.preventDefault();
        setErr(null);
        setSubmitting(true);
        try {
            await login(username, password);
            // login 内でリダイレクトされる
        } catch (e) {
            const msg = e?.response?.data?.detail || "サインインに失敗しました";
            setErr(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <form onSubmit={onSubmit} className="space-y-6">
                <div>
                    <label
                        htmlFor="username"
                        className="block text-sm/6 font-medium text-gray-900"
                    >
                        Username
                    </label>
                    <div className="mt-2">
                        <input
                            id="username"
                            name="username"
                            type="text"
                            required
                            autoComplete="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:outline-indigo-600"
                        />
                    </div>
                </div>

                <div>
                    <div className="flex items-center justify-between">
                        <label
                            htmlFor="password"
                            className="block text-sm/6 font-medium text-gray-900"
                        >
                            Password
                        </label>
                        <div className="text-sm">
                            <Link
                                to="/password-reset"
                                className="font-semibold text-indigo-600 hover:text-indigo-500"
                            >
                                パスワードをお忘れですか？
                            </Link>
                        </div>
                    </div>
                    <div className="mt-2">
                        <PasswordField
                            id="password"
                            name="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                        />
                    </div>
                </div>

                <FormError message={err} />

                <div>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
                    >
                        {submitting ? "Signing in..." : "Sign in"}
                    </button>
                </div>
            </form>

            <p className="mt-10 text-center text-sm/6 text-gray-500">
                まだアカウントを作成していませんか？{" "}
                <Link
                    to="/signup"
                    className="font-semibold text-indigo-600 hover:text-indigo-500"
                >
                    サインアップ
                </Link>
            </p>
        </>
    );
}