// 企業アカウント（corporate）向け専用ルート
// - isCorporate=true（管理者 or "corporate"）のみ通す
import RequireRole from "./RequireRole";

export default function EventCreatorRoute() {
    return (
        <RequireRole
            requireLogin
            allow={(auth) => auth.isCorporate}
            redirectTo="/forbidden"
        />
    );
}