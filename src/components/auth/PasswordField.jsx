import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordField({
    id = "password",
    name = "password",
    value,
    onChange,
    autoComplete = "current-password",
    required = true,
    showToggle = true,
}) {
    const [show, setShow] = useState(false);
    const type = show ? "text" : "password";

    return (
        <div className="relative">
            <input
                id={id}
                name={name}
                type={type}
                required={required}
                autoComplete={autoComplete}
                value={value}
                onChange={onChange}
                className="block w-full rounded-md bg-white px-3 py-1.5 pr-10 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:outline-indigo-600"
            />
            {showToggle && (
                <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 hover:text-gray-700"
                    aria-label={show ? "パスワードを非表示にする" : "パスワードを表示する"}
                >
                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
            )}
        </div>
    );
}