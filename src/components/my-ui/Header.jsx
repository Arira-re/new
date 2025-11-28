import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/useAuth";

import HeaderPc from "./HeaderPc";
import HeaderMobile from "./HeaderMobile";
import api from "../../api/client";

export default function Header() {
    const { user, isAuthenticated, isCorporate, isAdmin, logout, updateUser } = useAuth();
    const navigate = useNavigate();

    // PCプロフィールメニュー
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const profileRef = useRef(null);

    // モバイルメニュー
    const [mobileOpen, setMobileOpen] = useState(false);

    // アイコンアップロード用
    const fileInputRef = useRef(null);
    const [iconUploading, setIconUploading] = useState(false);
    const [iconError, setIconError] = useState(null);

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

    // アイコン選択ダイアログを開く
    const handleOpenIconPicker = () => {
        setIconError(null);
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    // ファイル選択後のアップロード
    const handleIconFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIconError(null);
        setIconUploading(true);
        try {
            const formData = new FormData();
            formData.append("icon_image", file);

            const { data } = await api.post("/api/auth/me/icon/", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            if (data.icon_url) {
                updateUser({ profile_image: data.icon_url });
            }
        } catch (err) {
            const msg =
                err?.response?.data?.detail ||
                "アイコン画像のアップロードに失敗しました。";
            setIconError(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setIconUploading(false);
            // 同じファイルを選んでも change が発火するように初期化
            e.target.value = "";
        }
    };

    return (
        <header className="w-full bg-gray-900 text-white">
            {/* アイコン用の隠しファイル入力 */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleIconFileChange}
            />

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
                onOpenIconPicker={handleOpenIconPicker}
                iconUploading={iconUploading}
                iconError={iconError}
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
                onOpenIconPicker={handleOpenIconPicker}
                iconUploading={iconUploading}
                iconError={iconError}
            />
        </header>
    );
}