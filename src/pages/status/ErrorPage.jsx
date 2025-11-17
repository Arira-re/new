import StatusPage from "./StatusPage";

export default function ErrorPage() {
    return (
        <StatusPage
            statusCode={500}
            title="エラーが発生しました"
            description="サーバー側で問題が発生しました。時間をおいて再度お試しください。"
            showBack={false}
        />
    );
}