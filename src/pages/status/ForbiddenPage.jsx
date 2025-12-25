import StatusPage from "./StatusPage";

export default function ForbiddenPage() {
    return (
        <StatusPage
            statusCode={403}
            title="アクセスできません"
            description="このページにアクセスする権限がありません。"
        />
    );
}