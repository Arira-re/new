import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Test() {
    const [content, setContent] = useState("");

    useEffect(() => {
        fetch("/public/file_management.md")
            .then((res) => res.text())
            .then(setContent)
            .catch(() => setContent("記事本文の読み込みに失敗しました"));
    }, []);

    return (
        <div className="prose mx-auto">
            <p>ここはTest</p>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
            </ReactMarkdown>
        </div>
    );
}
