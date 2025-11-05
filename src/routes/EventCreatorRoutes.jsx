// 企業アカウント（corporate）向け専用ルート
// - isCorporate=true（管理者 or "corporate"）のみ通す
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/useAuth";

export default function EventCreatorRoute() {
    const { loading, isCorporate } = useAuth();
    if (loading) return null;
    return isCorporate ? <Outlet /> : <Navigate to="/" replace />;
}