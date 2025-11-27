import AuthLayout from "../../components/auth/AuthLayout.jsx";
import SignupForm from "../../components/auth/SignupForm.jsx";

export default function SignUp() {
    return (
        <AuthLayout
            title="Create your account"
            seoTitle="サインアップ"
        >
            <SignupForm />
        </AuthLayout>
    );
}