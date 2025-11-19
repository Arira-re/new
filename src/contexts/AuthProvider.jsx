import React, { useState, useEffect } from "react";
import AuthContext from "./AuthContext";
import api from "../api/client";
import { useNavigate } from "react-router-dom";

/**
 * AuthProvider: コンポーネントだけをエクスポートするファイル
 */
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const initAuth = async () => {
            setLoading(true);

            try {
                // 1. CSRF
                try {
                    await api.get("/api/auth/csrf/");
                } catch {
                    setUser(null);
                    return;
                }

                // 2. /me
                try {
                    const { data } = await api.get("/api/auth/me/");
                    setUser(data.user);
                } catch {
                    setUser(null);
                }
            } finally {
                setLoading(false);
            }
        };

        initAuth();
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

    const accountType =
        user?.account_type ||
        (user?.is_superuser
            ? "admin"
            : (user?.groups || []).includes("corporate")
                ? "corporate"
                : "general");

    const caps =
        user?.capabilities ||
        (accountType === "admin"
            ? ["bookmark", "register", "event:create"]
            : accountType === "corporate"
                ? ["bookmark", "register", "event:create"]
                : ["bookmark", "register"]);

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
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}