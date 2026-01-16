import React, { useState, useEffect } from "react";
import AuthContext from "./AuthContext";
import api from "../../api/client";
import { useNavigate } from "react-router-dom";

/**
* AuthProvider: コンポーネントだけをエクスポートするファイルにする
* - ここではコンテキスト値の生成と AuthContext.Provider のラップだけを行う
*/
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    

    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                // CSRF cookie を確保（失敗しても続行）
                try { await api.get("/api/auth/csrf/"); } catch { }

                // 直接 /me/ を叩いてサーバ側のセッションを検証する
                // ブラウザ側で sessionid が HttpOnly の場合でも Cookie は送られるため正しく判定できる
                const { data } = await api.get("/api/auth/me/");
                setUser(data.user);
            } catch  {
                // 401/403 等で未認証なら null にする
                setUser(null);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const fetchMeAndRedirect = async (redirectTo) => {
        const { data } = await api.get("/api/auth/me/");
        setUser(data.user);
        if (redirectTo !== undefined) {
            navigate(redirectTo ?? "/", { replace: true });
        }
        return data.user;
    };

    const login = async (username, password, redirectTo = "/") => {
        await api.post("/api/auth/login/", { username, password });
        return fetchMeAndRedirect(redirectTo);
    };

    const adminLogin = async (username, password, redirectTo = "/admin") => {
        await api.post("/api/auth/admin/login/", { username, password });
        return fetchMeAndRedirect(redirectTo);
    };

    const logout = async () => {
        try {
            await api.post("/api/auth/logout/");
        } finally {
            setUser(null);
            navigate("/", { replace: true });
        }
    };

    const accountType = user?.account_type ||
        (user?.is_superuser ? "admin" : ((user?.groups || []).includes("corporate") ? "corporate" : "general"));

    const caps = user?.capabilities || (
        accountType === "admin" ? ["bookmark", "register", "event:create"]
            : accountType === "corporate" ? ["bookmark", "register", "event:create"]
                : ["bookmark", "register"]
    );

    const updateUser = (patch) => {
        setUser((prev) => (prev ? { ...prev, ...patch } : prev));
    };

    const value = {
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin: accountType === "admin",
        isCorporate: accountType === "admin" || accountType === "corporate",
        capabilities: caps,
        accountType,
        login,
        adminLogin,
        logout,
        updateUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}