import { Navigate, Outlet } from "react-router-dom";
import StatusPage from "../pages/status/StatusPage";
import { useAuth } from "@/contexts/auth/useAuth";

export default function RequireRole({
    allow,            // (auth) => boolean
    redirectTo = "/", // 権限なし時の遷移先（今回は Forbidden に寄せる）
    requireLogin = false,
}) {
    const auth = useAuth();

    if (auth.loading) {
        return (
            <StatusPage
                statusCode="..."
                title="読み込み中"
                description="ユーザー情報を確認しています。"
                showBack={false}
            />
        );
    }

    if (requireLogin && !auth.isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    const ok = typeof allow === "function" ? !!allow(auth) : true;
    if (!ok) {
        return <Navigate to={redirectTo} replace />;
    }

    return <Outlet />;
}