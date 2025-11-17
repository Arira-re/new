import StatusPage from "./StatusPage";

export default function ForbiddenPage() {
    return (
        <StatusPage
            statusCode={403}
            title="このページへはアクセスできません"
            description="必要な権限がないため、このページを表示できません。"
        />
    );
}