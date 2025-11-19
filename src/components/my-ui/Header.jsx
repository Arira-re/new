import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/useAuth";

import HeaderPc from "./HeaderPc";
import HeaderMobile from "./HeaderMobile";

export default function Header() {
    const { user, isAuthenticated, isCorporate, isAdmin, logout } = useAuth();
    const navigate = useNavigate();

    // PCプロフィールメニュー
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const profileRef = useRef(null);

    // モバイルメニュー
    const [mobileOpen, setMobileOpen] = useState(false);

    // 外側クリック
    useEffect(() => {
        function handleClick(e) {
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setProfileMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    // Escape閉じ
    useEffect(() => {
        function onKey(e) {
            if (e.key === "Escape") {
                setProfileMenuOpen(false);
                setMobileOpen(false);
            }
        }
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
            {/* PC */}
            <HeaderPc
                user={user}
                isAuthenticated={isAuthenticated}
                isCorporate={isCorporate}
                isAdmin={isAdmin}
                profileMenuOpen={profileMenuOpen}
                setProfileMenuOpen={setProfileMenuOpen}
                handleGotoCreateEvent={handleGotoCreateEvent}
                handleLogout={handleLogout}
                profileRef={profileRef}
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
            />

            {/* Mobile */}
            <HeaderMobile
                user={user}
                isAuthenticated={isAuthenticated}
                isCorporate={isCorporate}
                isAdmin={isAdmin}
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
                handleGotoCreateEvent={handleGotoCreateEvent}
                handleLogout={handleLogout}
            />
        </header>
    );
}
