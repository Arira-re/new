import AuthLayout from "../../components/auth/AuthLayout.jsx";
import PasswordResetRequestForm from "../../components/auth/PasswordResetRequestForm.jsx";

export default function PasswordResetRequest() {
    return (
        <AuthLayout
            title="パスワードリセット"
            seoTitle="パスワードリセット"
        >
            <PasswordResetRequestForm />
        </AuthLayout>
    );
}