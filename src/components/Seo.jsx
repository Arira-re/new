import { Helmet } from "react-helmet-async";

const siteName = "わかんね";    // サイト名
const defaultDescription = "わかんないものはわかんないです。"; // デフォルト description

export default function Seo({
    title,                // ページ固有タイトル（通常はこちらを使用）
    description,          // ページ固有 description（省略で defaultDescription）
    robots,               // "noindex" など（省略可）
    helmet,               // ArticleLayout 用: { title, description } などをまとめたオブジェクト
    children,             // 追加で入れたいタグがあれば
}) {
    // title / description が明示されていればそちらを優先し、
    // 無ければ helmet から拾う（ArticleLayout との後方互換用）
    const resolvedTitle = title ?? helmet?.title ?? "";
    const resolvedDescription = description ?? helmet?.description ?? defaultDescription;

    const fullTitle = resolvedTitle ? `${resolvedTitle} | ${siteName}` : siteName;
    const metaDescription = resolvedDescription || defaultDescription;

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