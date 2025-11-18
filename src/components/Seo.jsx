import { Helmet } from "react-helmet-async";

const siteName = "わかんね";    // サイト名
const defaultDescription = "わかんないものはわかんないです。"; // デフォルト description

export default function SeoHelmet({
    title,                // ページ固有タイトル（必須）
    description,          // ページ固有 description（省略で defaultDescription）
    robots,               // "noindex" など（省略可）
    children,             // 追加で入れたいタグがあれば
}) {
    const fullTitle = title ? `${title} | ${siteName}` : siteName;
    const metaDescription = description || defaultDescription;

    return (
        <Helmet>
            <title>{fullTitle}</title>
            <meta name="description" content={metaDescription} />
            {robots && <meta name="robots" content={robots} />}

            {/* OGP の最低限（必要ならここで共通管理） */}
            <meta property="og:site_name" content={siteName} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={metaDescription} />

            {children}
        </Helmet>
    );
}