import { Link } from "react-router-dom";
import Seo from "../../components/Seo.jsx";
export default function SignUpRe() {
    return (
        <div className="min-h-[60vh] flex items-center justify-center px-6">
            <Seo
                title="サインアップ完了"
            />
            <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-green-100 flex items-center justify-center">
                    <span className="text-2xl">✅</span>
                </div>
                <h1 className="text-2xl font-bold mb-2">サインアップ完了</h1>
                <p className="text-gray-600 mb-6">アカウントを作成しました。ログインして開始しましょう。</p>
                <div className="flex gap-3 justify-center">
                    <Link
                        to="/login"
                        className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500"
                    >
                        ログインへ
                    </Link>
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
                    >
                        トップへ戻る
                    </Link>
                </div>
            </div>
        </div>
    )
}