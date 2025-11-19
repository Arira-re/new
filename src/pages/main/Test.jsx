import {
    Accordion,
    AccordionItem,
    AccordionTrigger,
    AccordionContent,
} from "@/components/ui/accordion";
import MarkdownLoader from "@/components/MarkdownLoader";

export default function Test() {
    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <h2>ドキュメント</h2>

            <Accordion type="single" collapsible>
                <AccordionItem value="test">
                    <AccordionTrigger>フォルダの分類について</AccordionTrigger>
                    <AccordionContent>
                        <div className="prose mx-auto">
                            <MarkdownLoader src="/file_management.md" />
                        </div>
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="api">
                    <AccordionTrigger>API Reference</AccordionTrigger>
                    <AccordionContent>
                        <div className="text-base prose mx-auto max-w-none">
                            <MarkdownLoader src="/API_REFERENCE_auth.md" />
                        </div>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="git">
                    <AccordionTrigger>API Reference</AccordionTrigger>
                    <AccordionContent>
                        <div className="text-base prose mx-auto max-w-none">
                            <MarkdownLoader src="/Git_Management.md" />
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}