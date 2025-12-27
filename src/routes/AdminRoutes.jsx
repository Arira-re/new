// 管理者専用ルートガード（is_superuser のみ入場可）
import RequireRole from "./RequireRole";

export default function AdminRoute() {
    return (
        <RequireRole
            requireLogin
            allow={(auth) => auth.isAdmin}
            redirectTo="/forbidden"
        />
    );
}