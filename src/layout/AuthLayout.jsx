import Seo from "../components/Seo.jsx";

export default function AuthLayout({
    title,
    description,
    seoTitle,
    seoDescription,
    children,
}) {
    const pageTitle = seoTitle ?? title;

    return (
        <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
            {/* SEO */}
            <Seo
                title={pageTitle}
                description={seoDescription ?? description}
            />

            {/* 見出し */}
            {title && (
                <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                    <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight text-gray-900">
                        {title}
                    </h2>
                </div>
            )}

            {/* 本体 */}
            <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
                {children}
            </div>
        </div>
    );
}