import { Link } from "react-router-dom";

export default function HeaderMobile({
    user,
    isAuthenticated,
    isCorporate,
    isAdmin,
    mobileOpen,
    setMobileOpen,
    handleGotoCreateEvent,
    handleLogout,
    onOpenIconPicker,
    iconUploading,
    iconError,
}) {
    const profileInitial = user?.username ? user.username[0].toUpperCase() : "?";
    const profileImageSrc = user?.profile_image || null;

    return (
        <div className={`md:hidden bg-gray-800 text-white transition-max-h duration-200 overflow-hidden ${mobileOpen ? "max-h-screen py-4" : "max-h-0"}`}>
            <div className="px-4 space-y-3">
                <nav className="flex flex-col gap-2">
                    <Link to="/about" className="px-2 py-2 hover:bg-gray-700 rounded-md" onClick={() => setMobileOpen(false)}>
                        About
                    </Link>
                    <Link to="/contact" className="px-2 py-2 hover:bg-gray-700 rounded-md" onClick={() => setMobileOpen(false)}>
                        Contact
                    </Link>
                    <Link to="/events" className="px-2 py-2 hover:bg-gray-700 rounded-md" onClick={() => setMobileOpen(false)}>
                        Events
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
                            <div className="px-2 py-2 flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden border border-gray-600">
                                    {profileImageSrc ? (
                                        <img
                                            src={profileImageSrc}
                                            alt={user?.username}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-xs font-semibold">
                                            {profileInitial}
                                        </span>
                                    )}
                                </div>
                                <div>
                                    <div className="font-medium">{user.username}</div>
                                    <div className="text-xs text-gray-400">{user.email}</div>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => { onOpenIconPicker(); }}
                                className="w-full text-left px-2 py-2 text-sm hover:bg-gray-700 rounded-md"
                                disabled={iconUploading}
                            >
                                {iconUploading ? "アイコンをアップロード中..." : "アイコンを変更"}
                            </button>
                            {iconError && (
                                <p className="px-2 text-xs text-red-400 whitespace-pre-line">
                                    {iconError}
                                </p>
                            )}

                            {(isCorporate || user.is_superuser) && (
                                <button
                                    onClick={() => { setMobileOpen(false); handleGotoCreateEvent(); }}
                                    className="w-full text-left px-2 py-2 hover:bg-gray-700 rounded-md"
                                >
                                    イベント作成
                                </button>
                            )}

                            <Link to="/bookmarks" className="block px-2 py-2 hover:bg-gray-700 rounded-md" onClick={() => setMobileOpen(false)}>
                                ブックマーク
                            </Link>

                            <Link to="/registrations" className="block px-2 py-2 hover:bg-gray-700 rounded-md" onClick={() => setMobileOpen(false)}>
                                参加登録
                            </Link>

                            <button
                                onClick={() => { setMobileOpen(false); handleLogout(); }}
                                className="w-full text-left px-2 py-2 text-red-400 hover:bg-gray-700 rounded-md"
                            >
                                Log out
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}