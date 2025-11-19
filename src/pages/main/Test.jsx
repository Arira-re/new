import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import ReactMDL from "../../components/MarkdownLoader";
import remarkGfm from "remark-gfm";
import {
    Accordion,
    AccordionItem,
    AccordionTrigger,
    AccordionContent,
} from "@/components/ui/accordion";

export default function Test() {

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <h2>ドキュメント</h2>

            <Accordion type="single" collapsible>
                <AccordionItem value="test">
                    <AccordionTrigger>フォルダの分類について</AccordionTrigger>
                    <AccordionContent>
                        <div className="text-base prose mx-auto max-w-none">
                            <ReactMDL src="/file_management.md" />
                        </div>
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="api">
                    <AccordionTrigger>API Reference</AccordionTrigger>
                    <AccordionContent>
                        <div className="text-base prose mx-auto max-w-none">
                            <ReactMDL src="/API_REFERENCE_auth.md" />
                        </div>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="rules">
                    <AccordionTrigger>Gitルール</AccordionTrigger>
                    <AccordionContent>
                        <div className="text-base prose mx-auto max-w-none">
                            <ReactMDL src="/Git_Management.md" />
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
