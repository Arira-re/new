import React from "react";
import {
    MDXEditor,
    headingsPlugin,
    listsPlugin,
    linkPlugin,
    quotePlugin,
    markdownShortcutPlugin,
    thematicBreakPlugin,
    codeBlockPlugin,
    codeMirrorPlugin,
    toolbarPlugin,
    BoldItalicUnderlineToggles,
    ListsToggle,
    UndoRedo,
    Separator,
    CreateLink,
    imagePlugin,
    DiffSourceToggleWrapper,
    InsertImage,
    InsertCodeBlock,
    InsertThematicBreak,
} from "@mdxeditor/editor";
import { linkDialogPlugin, diffSourcePlugin } from "@mdxeditor/editor";
import "@mdxeditor/editor/style.css";
import BlockTypeSelectJapanese from "@/event/components/edit/BlockTypeSelectJapanese";
import { uploadEventBodyImage } from "@/event/utils/eventEditImages";

export default function EventBodyEditor({ editorRef, markdown, onChange, eventId }) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
                本文（Markdown / Rich Text）
            </label>
            <div className="border border-gray-300 rounded-md bg-white">
                <MDXEditor
                    ref={editorRef}
                    markdown={markdown}
                    onChange={onChange}
                    contentEditableClassName="mdxeditor-content prose max-w-none"
                    plugins={[
                        headingsPlugin(),
                        listsPlugin(),
                        linkPlugin(),
                        linkDialogPlugin(),
                        quotePlugin(),
                        thematicBreakPlugin(),
                        markdownShortcutPlugin(),
                        codeBlockPlugin({ defaultCodeBlockLanguage: "ts" }),
                        codeMirrorPlugin({
                            codeBlockLanguages: {
                                ts: "TypeScript",
                                js: "JavaScript",
                                bash: "Bash",
                                json: "JSON",
                                md: "Markdown",
                            },
                        }),
                        imagePlugin({
                            imageUploadHandler: async (file) => {
                                try {
                                    return await uploadEventBodyImage(Number(eventId), file);
                                } catch {
                                    return URL.createObjectURL(file); // fallback
                                }
                            },
                        }),
                        diffSourcePlugin({
                            viewMode: "rich-text",
                        }),
                        toolbarPlugin({
                            toolbarContents: () => (
                                <DiffSourceToggleWrapper>
                                    <UndoRedo />
                                    <Separator />
                                    <BlockTypeSelectJapanese />
                                    <Separator />
                                    <BoldItalicUnderlineToggles />
                                    <ListsToggle />
                                    <Separator />
                                    <InsertImage />
                                    <InsertCodeBlock />
                                    <InsertThematicBreak />
                                    <CreateLink />
                                    <Separator />
                                </DiffSourceToggleWrapper>
                            ),
                        }),
                    ]}
                />
            </div>
            <p className="mt-1 text-xs text-gray-500">
                ツールバー右側のトグルでソース表示に切り替えできます。
            </p>
        </div>
    );
}
