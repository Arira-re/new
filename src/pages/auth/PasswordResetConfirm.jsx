import AuthLayout from "../../components/auth/AuthLayout.jsx";
import PasswordResetConfirmForm from "../../components/auth/PasswordResetConfirmForm.jsx";

export default function PasswordResetConfirm() {
    return (
        <AuthLayout
            title="新しいパスワードの設定"
            seoTitle="パスワードリセット確認"
        >
            <PasswordResetConfirmForm />
        </AuthLayout>
    );
}