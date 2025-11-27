import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../api/client";
import PasswordField from "./PasswordField.jsx";
import FormError from "./FormError.jsx";

export default function SignupForm() {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [passwordConfirm, setPasswordConfirm] = useState("");
    const [err, setErr] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const onSubmit = async (e) => {
        e.preventDefault();
        setErr(null);

        if (password !== passwordConfirm) {
            setErr("パスワードが一致しません。");
            return;
        }

        setSubmitting(true);
        try {
            await api.post("/api/auth/signup/", { username, email, password });
            navigate("/signup-re", { replace: true, state: { signup: "ok" } });
        } catch (e) {
            const d = e?.response?.data;
            const msg = Array.isArray(d?.detail)
                ? d.detail.join(" / ")
                : d?.detail || "サインアップに失敗しました";
            setErr(msg);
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
                    <input
                        id="username"
                        name="username"
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="mt-2 block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 outline-gray-300 focus:outline-2 focus:outline-indigo-600"
                    />
                </div>

                <div>
                    <label
                        htmlFor="email"
                        className="block text-sm/6 font-medium text-gray-900"
                    >
                        Email address
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-2 block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 outline-gray-300 focus:outline-2 focus:outline-indigo-600"
                    />
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="block text-sm/6 font-medium text-gray-900"
                    >
                        Password
                    </label>
                    <div className="mt-2">
                        <PasswordField
                            id="password"
                            name="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                        英字と数字を含む 8 文字以上のパスワードを設定してください。
                    </p>
                </div>

                <div>
                    <label
                        htmlFor="passwordConfirm"
                        className="block text-sm/6 font-medium text-gray-900"
                    >
                        Confirm password
                    </label>
                    <div className="mt-2">
                        <PasswordField
                            id="passwordConfirm"
                            name="passwordConfirm"
                            autoComplete="new-password"
                            value={passwordConfirm}
                            onChange={(e) => setPasswordConfirm(e.target.value)}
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
                        {submitting ? "Signing up..." : "Sign up"}
                    </button>
                </div>
            </form>

            <p className="mt-10 text-center text-sm/6 text-gray-500">
                すでにアカウントをお持ちですか？{" "}
                <Link
                    to="/login"
                    className="font-semibold text-indigo-600 hover:text-indigo-500"
                >
                    サインイン
                </Link>
            </p>
        </>
    );
}