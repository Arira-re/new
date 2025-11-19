import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
    Accordion,
    AccordionItem,
    AccordionTrigger,
    AccordionContent,
} from "@/components/ui/accordion";

export default function Test() {
    const [content, setContent] = useState("");
    const [apiContent, setApiContent] = useState("");
    const [loading, setLoading] = useState({ test: true, api: true });

    useEffect(() => {
        fetch("/file_management.md")
            .then((res) => (res.ok ? res.text() : Promise.reject()))
            .then((text) => setContent(text))
            .catch(() => setContent("読み込みに失敗しました"))
            .finally(() => setLoading((s) => ({ ...s, test: false })));

        fetch("/API_REFERENCE_auth.md")
            .then((res) => (res.ok ? res.text() : Promise.reject()))
            .then((text) => setApiContent(text))
            .catch(() => setApiContent("読み込みに失敗しました"))
            .finally(() => setLoading((s) => ({ ...s, api: false })));
    }, []);

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <h2>ドキュメント</h2>

            <Accordion type="single" collapsible>
                <AccordionItem value="test">
                    <AccordionTrigger>フォルダの分類について</AccordionTrigger>
                    <AccordionContent>
                        <div className="prose mx-auto">
                            {loading.test ? (
                                <p>読み込み中…</p>
                            ) : (
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {content}
                                </ReactMarkdown>
                            )}
                        </div>
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="api">
                    <AccordionTrigger>API Reference</AccordionTrigger>
                    <AccordionContent>
                        <div className="text-base prose mx-auto max-w-none">
                            {loading.api ? (
                                <p>読み込み中…</p>
                            ) : (
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {apiContent}
                                </ReactMarkdown>
                            )}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
