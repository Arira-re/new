import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import EventSearchBar from "@/event/components/EventSearchBar";

export default function HeaderPc({
    user,
    isAuthenticated,
    isCorporate,
    isAdmin,
    profileMenuOpen,
    setProfileMenuOpen,
    handleGotoCreateEvent,
    handleLogout,
    profileRef,
    mobileOpen,
    setMobileOpen,
    searchText,
    setSearchText,
    onSearch,
}) {
    const profileInitial = user?.username ? user.username[0].toUpperCase() : "?";
    const profileImageSrc = user?.profile_image || null;
    const isAuthedUser = Boolean(isAuthenticated && user);

    const toggleProfileMenu = () => setProfileMenuOpen((p) => !p);
    const closeProfileMenu = () => setProfileMenuOpen(false);
    const menuItemClass = "block px-4 py-2 text-sm hover:bg-gray-700";

    return (
        <div className="mx-auto px-2 sm:px-4">
            <div className="h-16 flex items-center">
                {/* 左ロゴ */}
                <div className="flex items-center gap-8">
                    <Link to="/" className="text-2xl font-bold">
                        がぞう
                    </Link>
                </div>

                {/* 中央（md以上で表示） */}
                <div className="hidden md:flex flex-1 justify-center px-4 text-black">
                    <div className="w-full max-w-lg">
                        <div className="flex items-center gap-2">
                            <div className="flex-1">
                                <EventSearchBar value={searchText} onChange={setSearchText} />
                            </div>
                            <button
                                type="button"
                                onClick={onSearch}
                                className="rounded-md bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-500"
                            >
                                検索
                            </button>
                        </div>
                    </div>
                </div>

                {/* 右側 */}
                <div className="ml-auto flex items-center gap-4" ref={profileRef}>
                    {/* PCのログイン状態 */}
                    <div className="hidden md:flex items-center gap-4">
                        {isAdmin && isAuthedUser && (
                            <Link to="/admin" className="px-3 py-1 rounded-md bg-amber-600 text-black font-medium hover:bg-amber-500">
                                Admin
                            </Link>
                        )}

                        {!isAuthedUser ? (
                            <Link to="/login" className="px-3 py-1 rounded-md border border-purple-600 text-purple-300 hover:bg-purple-600 hover:text-white">
                                Log in
                            </Link>
                        ) : (
                            <div className="relative">
                                <button
                                    onClick={toggleProfileMenu}
                                    aria-haspopup="menu"
                                    aria-expanded={profileMenuOpen}
                                    className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden border border-gray-600"
                                >
                                    {profileImageSrc ? (
                                        <img
                                            src={profileImageSrc}
                                            alt={user?.username}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-sm font-semibold">
                                            {profileInitial}
                                        </span>
                                    )}
                                </button>

                                {profileMenuOpen && (
                                    <div
                                        role="menu"
                                        className="absolute right-0 mt-2 w-60 bg-gray-800 text-white rounded-md shadow-lg border border-gray-700 z-50"
                                    >
                                        <Link
                                            to={`/users/${user.id}`}
                                            className="px-4 py-3 border-b border-gray-700 hover:bg-gray-700 block"
                                            onClick={closeProfileMenu}
                                        >
                                            <div className="flex items-center gap-3">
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
                                                    <div className="text-xs text-gray-300">{user.email}</div>
                                                </div>
                                            </div>
                                        </Link>

                                        <div className="py-1">
                                            {(isCorporate || user.is_superuser) && (
                                                <button
                                                    onClick={() => {
                                                        closeProfileMenu();
                                                        handleGotoCreateEvent();
                                                    }}
                                                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-700"
                                                >
                                                    イベント作成
                                                </button>
                                            )}
                                            <Link to="/bookmarks" className={menuItemClass} onClick={closeProfileMenu}>ブックマーク</Link>
                                            <Link to="/registrations" className={menuItemClass} onClick={closeProfileMenu}>参加登録</Link>
                                            <Link to="/contact" className={menuItemClass} onClick={closeProfileMenu}>お問い合わせ</Link>
                                        </div>

                                        <div className="border-t border-gray-700">
                                            <button
                                                onClick={() => {
                                                    closeProfileMenu();
                                                    handleLogout();
                                                }}
                                                className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700"
                                            >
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
    );
}