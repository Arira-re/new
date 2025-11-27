import { useState } from "react";
import { useAuth } from "../../contexts/useAuth";
import PasswordField from "./PasswordField.jsx";
import FormError from "./FormError.jsx";

export default function AdminLoginForm() {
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
        <form onSubmit={onSubmit} className="space-y-6">
            <div>
                <label
                    htmlFor="admin-username"
                    className="block text-sm/6 font-medium text-gray-900"
                >
                    Username
                </label>
                <div className="mt-2">
                    <input
                        id="admin-username"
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
                <label
                    htmlFor="admin-password"
                    className="block text-sm/6 font-medium text-gray-900"
                >
                    Password
                </label>
                <div className="mt-2">
                    <PasswordField
                        id="admin-password"
                        name="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
            </div>

            <FormError message={err} />

            <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-indigo-600 px-3 py-1.5 text-sm/6 font-semibold text-white disabled:opacity-50 hover:bg-indigo-500"
            >
                {submitting ? "Signing in..." : "Sign in"}
            </button>
        </form>
    );
}