import AuthLayout from "../../components/auth/AuthLayout.jsx";
import LoginForm from "../../components/auth/LoginForm.jsx";

export default function SignIn() {
    return (
        <AuthLayout
            title="Sign in to your account"
            seoTitle="サインイン"
        >
            <LoginForm />
        </AuthLayout>
    );
}