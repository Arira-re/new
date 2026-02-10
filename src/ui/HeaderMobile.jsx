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
}) {
    const profileInitial = user?.username ? user.username[0].toUpperCase() : "?";
    const profileImageSrc = user?.profile_image || null;
    const isAuthedUser = Boolean(isAuthenticated && user);

    const closeMenu = () => setMobileOpen(false);
    const navItemClass = "block px-2 py-2 hover:bg-gray-700 rounded-md";

    return (
        <div
            className={`md:hidden bg-gray-800 text-white transition-[max-height] duration-200 overflow-hidden ${
                mobileOpen ? "max-h-screen py-3" : "max-h-0"
            }`}
        >
            <div className="px-4">
                {/* 管理者（ログイン済みのみ） */}
                {isAdmin && isAuthedUser && (
                    <Link
                        to="/admin"
                        className="block px-2 py-2 bg-amber-600 text-black rounded-md"
                        onClick={closeMenu}
                    >
                        Admin
                    </Link>
                )}

                {!isAuthedUser ? (
                    <div className="space-y-2">
                        <Link
                            to="/admin-login"
                            className="block px-2 py-2 border border-amber-500 text-amber-300 rounded-md"
                            onClick={closeMenu}
                        >
                            Admin login
                        </Link>
                        <Link
                            to="/login"
                            className="block px-2 py-2 border border-purple-600 text-purple-300 rounded-md"
                            onClick={closeMenu}
                        >
                            Log in
                        </Link>
                    </div>
                ) : (
                    <>
                        <Link
                            to={`/users/${user.id}`}
                            className="px-2 py-2 flex items-center gap-3 hover:bg-gray-700 rounded-md"
                            onClick={closeMenu}
                        >
                            <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden border border-gray-600">
                                {profileImageSrc ? (
                                    <img
                                        src={profileImageSrc}
                                        alt={user?.username}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <span className="text-xs font-semibold">{profileInitial}</span>
                                )}
                            </div>

                            <div>
                                <div className="font-medium">{user.username}</div>
                                <div className="text-xs text-gray-400">{user.email}</div>
                            </div>
                        </Link>

                        <nav className="flex flex-col gap-1">
                            {(isCorporate || user.is_superuser) && (
                                <button
                                    onClick={() => {
                                        closeMenu();
                                        handleGotoCreateEvent();
                                    }}
                                    className="w-full text-left px-2 py-2 hover:bg-gray-700 rounded-md"
                                >
                                    イベント作成
                                </button>
                            )}

                            <Link to="/bookmarks" className={navItemClass} onClick={closeMenu}>
                                ブックマーク
                            </Link>

                            <Link to="/registrations" className={navItemClass} onClick={closeMenu}>
                                参加登録
                            </Link>
                            <Link to="/contact" className={navItemClass} onClick={closeMenu}>
                                お問い合わせ
                            </Link>
                        </nav>

                        <button
                            onClick={() => {
                                closeMenu();
                                handleLogout();
                            }}
                            className="w-full text-left px-2 py-2 text-red-400 hover:bg-gray-700 rounded-md"
                        >
                            Log out
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}