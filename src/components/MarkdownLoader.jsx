import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * props:
 * - src: 取得するパス（例: "/file_management.md"）
 * - className: wrapper に付けたいクラス（任意）
 * - loadingText: ローディング中の文言（任意）
 * - errorText: エラー時の文言（任意）
 */
export default function MarkdownLoader({
    src,
    className = "",
    loadingText = "読み込み中…",
    errorText = "読み込みに失敗しました",
}) {
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);

    useEffect(() => {
        if (!src) return;
        setLoading(true);
        setErr(null);
        fetch(src)
            .then((res) => (res.ok ? res.text() : Promise.reject()))
            .then((text) => setContent(text))
            .catch(() => {
                setErr(errorText);
                setContent("");
            })
            .finally(() => setLoading(false));
    }, [src, errorText]);

    if (loading) {
        return <p>{loadingText}</p>;
    }

    if (err) {
        return <p>{err}</p>;
    }

    return (
        <div className={className}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
            </ReactMarkdown>
        </div>
    );
}