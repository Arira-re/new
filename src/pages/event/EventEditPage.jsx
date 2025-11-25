import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
    BlockTypeSelect,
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
import api from "../../api/client";
import Seo from "../../components/Seo";

function BlockTypeSelectJapanese() {
    // 簡易翻訳マップ(これほかにも流用できそう)
    const translations = {
        "Paragraph": "テキスト",
        "Heading 1": "見出し 1",
        "Heading 2": "見出し 2",
        "Heading 3": "見出し 3",
        "Heading 4": "見出し 4",
        "Heading 5": "見出し 5",
        "Heading 6": "見出し 6",
        "Quote": "引用",
        "Code Block": "コードブロック",
        "Bulleted List": "箇条書き",
        "Numbered List": "番号付きリスト",
        // ライブラリが別の語を使っている場合はここに追加
        "Normal": "標準",
    };

    useEffect(() => {
        // テキストノードを走査して置換するヘルパー
        const replaceTexts = (root = document.body) => {
            // テキストノードだけを列挙してチェックする（英語の完全一致で置換）
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
            const nodesToUpdate = [];
            while (walker.nextNode()) {
                const node = walker.currentNode;
                const text = node.nodeValue && node.nodeValue.trim();
                if (!text) continue;
                // マップに完全一致する場合のみ置換（部分一致だと誤置換の可能性があるため）
                if (translations[text]) {
                    nodesToUpdate.push({ node, newText: translations[text] });
                }
            }
            nodesToUpdate.forEach(({ node, newText }) => {
                // node はテキストノードなので、親要素のテキストを安全に置き換える
                node.nodeValue = node.nodeValue.replace(node.nodeValue.trim(), newText);
            });
        };

        // 最初に一度実行
        replaceTexts();

        // MutationObserver でエディタの DOM 変化を監視して、ドロップダウン表示時などにも対応
        const observer = new MutationObserver((mutations) => {
            // 変更ごとに差し替えを試みる（パフォーマンス上問題があれば監視対象を絞る）
            replaceTexts();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
        });

        // 解除
        return () => observer.disconnect();
    }, []);

    // 実際の UI は既存の BlockTypeSelect をそのままレンダリングする（見た目を差し替えるのみ）
    return <BlockTypeSelect />;
}

export default function EventEditPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [initialLoadError, setInitialLoadError] = useState(null);

    const [title, setTitle] = useState("");
    const [bodyMarkdown, setBodyMarkdown] = useState("");
    const [tagInput, setTagInput] = useState("");
    const [isPublished, setIsPublished] = useState(false);

    const [recurrenceKind, setRecurrenceKind] = useState("");
    const [occurrencesSummary, setOccurrencesSummary] = useState([]);

    const [submitting, setSubmitting] = useState(false);
    const [err, setErr] = useState(null);

    const [mainImage, setMainImage] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const fileInputRef = useRef(null);

    const editorRef = useRef(null);

    useEffect(() => {
        (async () => {
            setLoading(true);
            setInitialLoadError(null);
            try {
                const { data } = await api.get(`/api/events/${id}/edit/`);
                setTitle(data.title || "");
                setBodyMarkdown(data.body_markdown || "");
                setIsPublished(!!data.is_published);
                setRecurrenceKind(data.recurrence_kind || "");
                const names = (data.tags || []).map((t) => t.name);
                setTagInput(names.join(", "));
                const occs = (data.occurrences || []).map((occ) => ({
                    id: occ.id,
                    start_at: occ.start_at,
                    end_at: occ.end_at,
                    is_canceled: occ.is_canceled,
                }));
                setOccurrencesSummary(occs);
                setMainImage(data.main_image || null);
            } catch (e) {
                const status = e?.response?.status;
                if (status === 404) {
                    setInitialLoadError("イベントが見つかりませんでした。");
                } else {
                    setInitialLoadError("イベント情報の取得に失敗しました。");
                }
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    const uploadBodyImage = async (eventId, file) => {
        const formData = new FormData();
        formData.append("image", file);
        const { data } = await api.post(
            `/api/events/${eventId}/body-images/`,
            formData,
            { headers: { "Content-Type": "multipart/form-data" } }
        );
        return data.image_url;
    };

    const handleMainImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingImage(true);
        setErr(null);
        try {
            const formData = new FormData();
            formData.append("image", file);
            const { data } = await api.post(
                `/api/events/${id}/main-image/`,
                formData,
                { headers: { "Content-Type": "multipart/form-data" } }
            );
            setMainImage(data.image_url);
        } catch (e) {
            const msg = e?.response?.data?.detail || "メイン画像のアップロードに失敗しました";
            setErr(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setUploadingImage(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    const buildPayload = (finalMarkdown) => {
        const tagList = tagInput
            .split(",")
            .map((name) => name.trim())
            .filter(Boolean);
        return {
            title,
            body_markdown: finalMarkdown,
            is_published: isPublished,
            tags_input: tagList,
        };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr(null);
        setSubmitting(true);
        try {
            const payload = buildPayload(bodyMarkdown);
            await api.patch(`/api/events/${id}/update/`, payload);
            navigate(`/events/${id}`, { replace: true });
        } catch (e) {
            const d = e?.response?.data;
            if (d && typeof d === "object") {
                const lines = [];
                Object.entries(d).forEach(([field, msgs]) => {
                    const joined = Array.isArray(msgs) ? msgs.join(" / ") : String(msgs);
                    lines.push(`${field}: ${joined}`);
                });
                setErr(lines.join("\n"));
            } else {
                const msg = e?.response?.data?.detail || "イベントの更新に失敗しました";
                setErr(Array.isArray(msg) ? msg.join(" / ") : msg);
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <p className="text-sm text-gray-600">読み込み中...</p>;
    if (initialLoadError) return <p className="text-red-600">{initialLoadError}</p>;

    return (
        <>
            <Seo
                title="イベント編集"
                description="既存イベントの本文や公開設定を更新します。"
            />
            <div className="max-w-4xl mx-auto py-6">
                <h1 className="text-2xl font-semibold mb-4">イベント編集</h1>

                {/* 開催パターン・日程（従来のボックス表示） */}
                <div className="mb-6 rounded-md border border-gray-200 bg-white p-4 text-sm text-gray-700">
                    <div className="mb-2">
                        <span className="font-semibold">開催パターン: </span>
                        <span>{recurrenceKind || "不明"}</span>
                    </div>

                    {occurrencesSummary.length > 0 && (
                        <div>
                            <p className="font-semibold mb-1">開催日程（編集不可）</p>
                            <div className="space-y-1 max-h-40 overflow-auto text-xs text-gray-600">
                                {occurrencesSummary.map((occ) => {
                                    const start = new Date(occ.start_at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
                                    const end = new Date(occ.end_at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
                                    return (
                                        <div key={occ.id}>
                                            {start} 〜 {end}
                                            {occ.is_canceled && (
                                                <span className="ml-1 text-red-500">(キャンセル)</span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="mt-4 space-y-6">
                    {/* タイトル */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            タイトル
                        </label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="イベントタイトル"
                        />
                    </div>

                    {/* タグ */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            タグ
                        </label>
                        <input
                            type="text"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            placeholder="例: 勉強会, オンライン"
                            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            カンマ区切りで複数タグを入力できます。
                        </p>
                    </div>

                    {/* メイン画像・アップロード・公開フラグ */}
                    <div className="flex items-center gap-6 flex-wrap">
                        {/* 左: メイン画像プレビュー */}
                        <div className="flex-shrink-0">
                            {mainImage ? (
                                <img
                                    src={mainImage}
                                    alt="メイン画像"
                                    className="h-24 w-36 object-cover rounded-md border border-gray-200"
                                />
                            ) : (
                                <div className="flex h-24 w-36 items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 text-xs text-gray-400">
                                    No Image
                                </div>
                            )}
                        </div>

                        {/* 中央: メイン画像アップロードボタン */}
                        <div className="flex-shrink-0">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleMainImageUpload}
                                className="hidden"
                                id="main-image-upload"
                                aria-label="メイン画像ファイル選択"
                            />
                            <button
                                type="button"
                                disabled={uploadingImage}
                                onClick={() => fileInputRef.current?.click()}
                                className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                aria-label="メイン画像をアップロードするファイルを選択"
                            >
                                {uploadingImage ? "アップロード中..." : "メイン画像を選択"}
                            </button>
                        </div>

                        {/* 右: 公開フラグ */}
                        <div className="flex items-center gap-2 ml-auto">
                            <input
                                id="is_published"
                                type="checkbox"
                                checked={isPublished}
                                onChange={(e) => setIsPublished(e.target.checked)}
                                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <label htmlFor="is_published" className="text-sm text-gray-900">
                                公開する
                            </label>
                        </div>
                    </div>

                    {/* 本文（Markdown / Rich Text） */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            本文（Markdown / Rich Text）
                        </label>
                        <div className="border border-gray-300 rounded-md bg-white">
                            <MDXEditor
                                ref={editorRef}
                                markdown={bodyMarkdown}
                                onChange={setBodyMarkdown}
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
                                                return await uploadBodyImage(Number(id), file);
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

                    {/* エラー表示 */}
                    {err && (
                        <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm whitespace-pre-line text-red-800">
                            {err}
                        </div>
                    )}

                    {/* ボタン */}
                    <div className="flex justify-between gap-3">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="inline-flex items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            キャンセル
                        </button>
                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                            >
                                {submitting ? "保存中..." : "保存する"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}