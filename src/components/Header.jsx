import { useState, useRef, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/useAuth";

export default function Header() {
    const { user, isAuthenticated, isCorporate, isAdmin, logout } = useAuth();
    const navigate = useNavigate();

    // PCプロフィールメニューの開閉
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const profileRef = useRef(null);

    // モバイルメニュー（ドロワー）
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        function handleClick(e) {
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setProfileMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") {
                setProfileMenuOpen(false);
                setMobileOpen(false);
            }
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, []);

    const handleLogout = () => {
        setProfileMenuOpen(false);
        logout();
    };

    const handleGotoCreateEvent = () => {
        setProfileMenuOpen(false);
        navigate("/events/new");
    };

    return (
        <header className="w-full bg-gray-900 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="h-16 flex items-center justify-between">
                    {/* 左: ロゴ */}
                    <div className="flex items-center gap-8">
                        <Link to="/" className="text-2xl font-bold">
                            がぞう
                        </Link>

                        {/* PC ナビ */}
                        <nav className="hidden md:flex items-center gap-6 text-lg">
                            <Link to="/about" className="hover:underline">
                                About
                            </Link>
                            <Link to="/contact" className="hover:underline">
                                Contact
                            </Link>
                        </nav>
                    </div>

                    {/* 右: アクション群 */}
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center gap-4" ref={profileRef}>
                            {isAdmin && (
                                <Link to="/admin" className="px-3 py-1 rounded-md bg-amber-600 text-black font-medium hover:bg-amber-500">
                                    Admin
                                </Link>
                            )}

                            {!isAuthenticated ? (
                                <Link to="/login" className="px-3 py-1 rounded-md border border-purple-600 text-purple-300 hover:bg-purple-600 hover:text-white">
                                    Log in
                                </Link>
                            ) : (
                                <div className="relative">
                                    <button
                                        onClick={() => setProfileMenuOpen((p) => !p)}
                                        aria-haspopup="menu"
                                        aria-expanded={profileMenuOpen}
                                        className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden border border-gray-600"
                                    >
                                        <img
                                            src="https://placehold.co/40x400"
                                            alt={user?.username || "User"}
                                            className="w-full h-full object-cover"
                                        />
                                    </button>

                                    {/* PCプロフィールメニュー（背景をモバイルと同じ色に統一） */}
                                    {profileMenuOpen && (
                                        <div
                                            role="menu"
                                            aria-labelledby="profile-button"
                                            className="absolute right-0 mt-2 w-52 bg-gray-800 text-white rounded-md shadow-lg border border-gray-700"
                                            style={{ zIndex: 40 }}
                                        >
                                            {/* ヘッダー部（ユーザー名・メール） */}
                                            <div className="px-4 py-3 border-b border-gray-700">
                                                <div className="font-medium">{user?.username}</div>
                                                <div className="text-xs text-gray-300">{user?.email}</div>
                                            </div>

                                            <div className="py-1">
                                                {/* 企業向け機能（イベント作成）は企業 or 管理者のみ */}
                                                {(isCorporate || user?.is_superuser) && (
                                                    <button
                                                        onClick={handleGotoCreateEvent}
                                                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-700"
                                                    >
                                                        イベント作成
                                                    </button>
                                                )}

                                                <Link to="/bookmarks" className="block px-4 py-2 text-sm hover:bg-gray-700">
                                                    ブックマーク
                                                </Link>

                                                <Link to="/registrations" className="block px-4 py-2 text-sm hover:bg-gray-700">
                                                    参加登録
                                                </Link>
                                            </div>

                                            <div className="border-t border-gray-700">
                                                <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700">
                                                    Log out
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* モバイルボタン */}
                        <div className="md:hidden">
                            <button
                                onClick={() => setMobileOpen((p) => !p)}
                                aria-label="Toggle menu"
                                aria-expanded={mobileOpen}
                                className="p-2 rounded-md bg-gray-800"
                            >
                                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* モバイルメニュー（md未満） */}
            <div className={`md:hidden bg-gray-800 text-white transition-max-h duration-200 overflow-hidden ${mobileOpen ? "max-h-screen py-4" : "max-h-0"}`}>
                <div className="px-4 space-y-3">
                    <nav className="flex flex-col gap-2">
                        <Link to="/about" className="px-2 py-2 hover:bg-gray-700 rounded-md" onClick={() => setMobileOpen(false)}>
                            About
                        </Link>
                        <Link to="/contact" className="px-2 py-2 hover:bg-gray-700 rounded-md" onClick={() => setMobileOpen(false)}>
                            Contact
                        </Link>
                    </nav>

                    <div className="border-t border-gray-700 pt-3">
                        {isAdmin && (
                            <Link to="/admin" className="block px-2 py-2 bg-amber-600 text-black rounded-md" onClick={() => setMobileOpen(false)}>
                                Admin
                            </Link>
                        )}

                        {!isAuthenticated ? (
                            <>
                                <Link to="/admin-login" className="block px-2 py-2 mt-2 border border-amber-500 text-amber-300 rounded-md" onClick={() => setMobileOpen(false)}>
                                    Admin
                                </Link>
                                <Link to="/login" className="block px-2 py-2 mt-2 border border-purple-600 text-purple-300 rounded-md" onClick={() => setMobileOpen(false)}>
                                    Log in
                                </Link>
                            </>
                        ) : (
                            <>
                                <div className="px-2 py-2">
                                    <div className="font-medium">{user?.username}</div>
                                    <div className="text-xs text-gray-400">{user?.email}</div>
                                </div>

                                {(isCorporate || user?.is_superuser) && (
                                    <button onClick={() => { setMobileOpen(false); navigate("/events/new"); }} className="w-full text-left px-2 py-2 hover:bg-gray-700 rounded-md">
                                        イベント作成
                                    </button>
                                )}

                                <Link to="/bookmarks" className="block px-2 py-2 hover:bg-gray-700 rounded-md" onClick={() => setMobileOpen(false)}>
                                    ブックマーク
                                </Link>

                                <Link to="/registrations" className="block px-2 py-2 hover:bg-gray-700 rounded-md" onClick={() => setMobileOpen(false)}>
                                    参加登録
                                </Link>

                                <button onClick={() => { setMobileOpen(false); logout(); }} className="w-full text-left px-2 py-2 text-red-400 hover:bg-gray-700 rounded-md">
                                    Log out
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}