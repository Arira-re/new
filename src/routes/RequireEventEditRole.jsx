import { Navigate, Outlet, useParams } from "react-router-dom";
import { useAuth } from "@/contexts/auth/useAuth";
import StatusPage from "../pages/status/StatusPage";

export default function RequireEventEditRole() {
    const { id } = useParams();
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

    if (!auth.isAuthenticated) {
        return <Navigate to="/login" replace state={{ redirectTo: `/events/${id}/edit` }} />;
    }

    // corporate or admin のみ許可（既存の isCorporate 定義に寄せる）
    if (!auth.isCorporate) {
        return (
            <Navigate
                to={`/events/${id}`}
                replace
                state={{
                    forbidden: true,
                    fallback: "/forbidden",
                }}
            />
        );
    }

    return <Outlet />;
}