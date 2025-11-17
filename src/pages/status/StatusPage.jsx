import { Link } from "react-router-dom";
import Seo from "../../components/Seo.jsx";
export default function StatusPage({
    statusCode,
    title,
    description,
    showHome = true,
    showBack = true,
    children,
}) {
    const pageTitle = `${statusCode} ${title} | new`;

    return (
        <>
            <Seo
                title={pageTitle}
                description={description}
            />

            <div className="min-h-[60vh] flex items-center justify-center px-6">
                <div className="w-full max-w-xl rounded-lg border border-gray-200 bg-white p-8 shadow-sm text-center">
                    <p className="text-sm font-semibold text-gray-400">{statusCode}</p>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
                        {title}
                    </h1>
                    <p className="mt-2 text-gray-600">{description}</p>

                    {children && <div className="mt-4 text-sm text-gray-700">{children}</div>}

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        {showHome && (
                            <Link
                                to="/"
                                className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                            >
                                トップへ戻る
                            </Link>
                        )}
                        {showBack && (
                            <button
                                type="button"
                                onClick={() => window.history.back()}
                                className="inline-flex items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                            >
                                ひとつ前のページに戻る
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}