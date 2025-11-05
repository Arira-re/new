// 管理者専用ルートガード（is_superuser のみ入場可）
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/useAuth";

export default function AdminRoute() {
    const { loading, isAdmin, isAuthenticated } = useAuth();
    if (loading) return null;
    if (!isAuthenticated) return <Navigate to="/admin-login" replace />;
    return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}