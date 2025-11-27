import AuthLayout from "../../components/auth/AuthLayout.jsx";
import AdminLoginForm from "../../components/auth/AdminLoginForm.jsx";

export default function AdminLogin() {
    return (
        <AuthLayout
            title="管理者ログイン"
            seoTitle="管理者ログイン"
        >
            <AdminLoginForm />
        </AuthLayout>
    );
}