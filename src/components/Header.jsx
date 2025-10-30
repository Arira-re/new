import { useState, useRef, useEffect } from "react";
import { Menu, X } from "lucide-react"; // ハンバーガー/閉じるアイコン

export default function Header() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false); // モバイルメニュー
    const [profileMenuOpen, setProfileMenuOpen] = useState(false); // PCプロフィールメニュー
    const profileRef = useRef(null);

    // 外クリックでプロフィールメニューを閉じる
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setProfileMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Escape で各メニューを閉じる
    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                setMenuOpen(false);
                setProfileMenuOpen(false);
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, []);

    return (
        <header className="w-full bg-gray-800 text-white px-6 md:px-10">
            {/* 上部バー */}
            <div className="h-20 flex items-center justify-between">
                {/* 左側：ロゴ + ナビリンク */}
                <div className="flex items-center gap-8">
                    <a href="/" className="text-2xl font-bold text-white">
                        がぞう
                    </a>

                    {/* PC表示のみ */}
                    <nav className="hidden md:flex gap-6 text-lg">
                        {["About", "Contact"].map((item) => (
                            <a
                                key={item}
                                href={`/${item.toLowerCase()}`}
                                className="hover:underline decoration-purple-400 decoration-2 underline-offset-4 transition"
                            >
                                {item}
                            </a>
                        ))}
                    </nav>
                </div>

                {/* 右側 */}
                <div className="flex items-center relative">
                    {/* PC表示 */}
                    <div className="hidden md:block" ref={profileRef}>
                        {isLoggedIn ? (
                            <div className="relative">
                                <button
                                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                                    className="w-10 h-10 rounded-full bg-gray-300 border border-gray-400 overflow-hidden"
                                    aria-haspopup="menu"
                                    aria-expanded={profileMenuOpen}
                                    aria-controls="profile-menu"
                                >
                                    <img
                                        src="https://via.placeholder.com/40"
                                        alt="User"
                                        className="w-full h-full object-cover"
                                    />
                                </button>

                                {/* プロフィールメニュー（PC用） */}
                                {profileMenuOpen && (
                                    <div
                                        id="profile-menu"
                                        role="menu"
                                        className="absolute right-0 mt-2 w-56 bg-gray-800 rounded-md shadow-lg py-2 z-10 border border-gray-700"
                                    >
                                        <button
                                            type="button"
                                            className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-700"
                                            onClick={() => setProfileMenuOpen(false)}
                                        >
                                            イベント作成
                                        </button>
                                        <button
                                            type="button"
                                            className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-700"
                                            onClick={() => setProfileMenuOpen(false)}
                                        >
                                            ブックマーク
                                        </button>
                                        <button
                                            type="button"
                                            className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-700"
                                            onClick={() => setProfileMenuOpen(false)}
                                        >
                                            参加登録
                                        </button>

                                        {/* 仕切り線 + Logout */}
                                        <div className="my-2 border-t border-gray-700" />
                                        <button
                                            type="button"
                                            className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700"
                                            onClick={() => {
                                                setIsLoggedIn(false);
                                                setProfileMenuOpen(false);
                                            }}
                                        >
                                            Log out
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button
                                className="px-4 py-1 border-2 border-purple-600 text-purple-600 rounded-md hover:bg-purple-600 hover:text-white transition"
                                onClick={() => setIsLoggedIn(true)}
                            >
                                Log in
                            </button>
                        )}
                    </div>

                    {/* モバイル表示 */}
                    <div className="md:hidden">
                        {isLoggedIn ? (
                            // ログイン時は丸アイコンでメニュー開閉
                            <button
                                type="button"
                                onClick={() => setMenuOpen((prev) => !prev)}
                                className="w-10 h-10 rounded-full bg-gray-300 border border-gray-400 overflow-hidden"
                                aria-label="Open menu"
                                aria-expanded={menuOpen}
                                aria-controls="mobile-menu"
                            >
                                <img
                                    src="https://via.placeholder.com/40"
                                    alt="User"
                                    className="w-full h-full object-cover"
                                />
                            </button>
                        ) : (
                            // 未ログイン時はハンバーガーアイコン
                            <button
                                onClick={() => setMenuOpen((prev) => !prev)}
                                aria-label="Open menu"
                                aria-expanded={menuOpen}
                                aria-controls="mobile-menu"
                            >
                                {menuOpen ? <X size={28} /> : <Menu size={28} />}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* モバイル用ドロップダウンメニュー */}
            <div
                id="mobile-menu"
                className={`md:hidden overflow-hidden transition-all duration-300 ${menuOpen ? "max-h-screen py-3" : "max-h-0"
                    }`}
            >
                <nav className="flex flex-col gap-3 text-lg border-t border-gray-700 pt-3">
                    {/* 既存の静的リンク */}
                    {["About", "Contact"].map((item) => (
                        <a
                            key={item}
                            href={`/${item.toLowerCase()}`}
                            className="hover:underline decoration-purple-400 decoration-2 underline-offset-4 transition px-1"
                            onClick={() => setMenuOpen(false)}
                        >
                            {item}
                        </a>
                    ))}

                    {/* ログイン時のみ：アプリ項目を統合表示 */}
                    {isLoggedIn && (
                        <>
                            <div className="border-t border-gray-700 my-1" />
                            <button
                                type="button"
                                className="text-left px-1 hover:underline decoration-purple-400 decoration-2 underline-offset-4 transition"
                                onClick={() => setMenuOpen(false)}
                            >
                                イベント作成
                            </button>
                            <button
                                type="button"
                                className="text-left px-1 hover:underline decoration-purple-400 decoration-2 underline-offset-4 transition"
                                onClick={() => setMenuOpen(false)}
                            >
                                ブックマーク
                            </button>
                            <button
                                type="button"
                                className="text-left px-1 hover:underline decoration-purple-400 decoration-2 underline-offset-4 transition"
                                onClick={() => setMenuOpen(false)}
                            >
                                参加登録
                            </button>
                        </>
                    )}

                    {/* 検証用のログイン/ログアウト */}
                    {!isLoggedIn ? (
                        <button
                            className="w-fit px-4 py-1 mt-1 border-2 border-purple-600 text-purple-600 rounded-md hover:bg-purple-600 hover:text-white transition"
                            onClick={() => {
                                setIsLoggedIn(true);
                                setMenuOpen(false);
                            }}
                        >
                            Log in
                        </button>
                    ) : (
                        <button
                            className="w-fit px-4 py-1 mt-1 border-2 border-purple-600 text-purple-600 rounded-md hover:bg-purple-600 hover:text-white transition"
                            onClick={() => {
                                setIsLoggedIn(false);
                                setMenuOpen(false);
                            }}
                        >
                            Log out
                        </button>
                    )}
                </nav>
            </div>
        </header>
    );
}