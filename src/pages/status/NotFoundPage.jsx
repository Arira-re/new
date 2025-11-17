import StatusPage from "./StatusPage";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
    return (
        <StatusPage
            statusCode={404}
            title="ページが見つかりません"
            description="お探しのページは削除されたか、URL が変更された可能性があります。"
        >
            <p>
                URL に間違いがないかご確認ください。
                <br />
                お困りの場合は{" "}
                <Link
                    to="/contact"
                    className="font-semibold text-indigo-600 hover:text-indigo-500"
                >
                    お問い合わせ
                </Link>
                からご連絡ください。
            </p>
        </StatusPage>
    );
}