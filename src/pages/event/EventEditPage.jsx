import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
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
import api from "@/api/client";
import Seo from "@/components/Seo";
import EventVenueMapAccordion from "@/components/event/EventVenueMapAccordion";
import { useVenueMapFeature } from "@/hooks/event/useVenueMapFeature";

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
    const location = useLocation();
    const initialNavStateRef = useRef(location?.state);

    const [loading, setLoading] = useState(true);
    const [initialLoadError, setInitialLoadError] = useState(null);

    const [title, setTitle] = useState("");
    const [bodyMarkdown, setBodyMarkdown] = useState("");
    const [tagInput, setTagInput] = useState("");
    const [isPublished, setIsPublished] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [err, setErr] = useState(null);

    const venueMap = useVenueMapFeature({
        eventId: id,
    });

    const [recurrenceKind, setRecurrenceKind] = useState("");
    const [occurrencesSummary, setOccurrencesSummary] = useState([]);
    // 過去イベント判定
    const now = new Date();
    const hasFutureOccurrence = (occurrencesSummary || []).some((occ) => {
        if (occ.is_canceled) return false;
        if (!occ.end_at) return false;
        return new Date(occ.end_at) >= now;
    });
    const isPastEvent = occurrencesSummary.length > 0 && !hasFutureOccurrence;


    // メイン画像関連
    const [mainImage, setMainImage] = useState(null); // プレビュー用 URL
    const [imageUploading, setImageUploading] = useState(false);
    const [imageErr, setImageErr] = useState(null);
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
                setMainImage(data.main_image || null);
                venueMap.hydrateFromApi(data);
                const names = (data.tags || []).map((t) => t.name).filter(Boolean);
                const navState = initialNavStateRef.current;
                const isFromCreate = !!navState?.fromCreate;
                const createdRecurrenceKind = navState?.createdRecurrenceKind;
                if (
                    isFromCreate &&
                    createdRecurrenceKind === "simple_weekly" &&
                    (data.recurrence_kind || "") === "simple_weekly" &&
                    !names.includes("定期開催")
                ) {
                    names.push("定期開催");
                }
                setTagInput(names.join(", "));

                // Create→Edit の state は初回表示で消費してクリアする（戻る操作などで再付与されないように）
                if (isFromCreate) {
                    navigate(`${location.pathname}${location.search}${location.hash}`, {
                        replace: true,
                        state: null,
                    });
                }
                const occs = (data.occurrences || []).map((occ) => ({
                    id: occ.id,
                    start_at: occ.start_at,
                    end_at: occ.end_at,
                    is_canceled: occ.is_canceled,
                }));
                setOccurrencesSummary(occs);
            } catch (e) {
                const status = e?.response?.status;
                if (status === 404) {
                    setInitialLoadError("イベントが見つかりませんでした。");
                } else if (status === 403) {
                    setInitialLoadError("このイベントはアーカイブ済みのため編集できません。");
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
            `/api/events/${eventId}/images/body/`,
            formData,
            { headers: { "Content-Type": "multipart/form-data" } }
        );
        return data.image_url;
    };

    const buildPayload = (finalMarkdown) => {
        const tagList = [];
        const rawParts = (tagInput || "").split(/[,，]/);
        rawParts.forEach((part) => {
            const trimmed = (part || "").trim();
            if (!trimmed) return;
            const normalized = trimmed.startsWith("#") ? trimmed.slice(1).trim() : trimmed;
            if (!normalized) return;
            if (tagList.includes(normalized)) return;
            tagList.push(normalized);
        });
        return {
            title,
            body_markdown: finalMarkdown,
            is_published: isPublished,
            tags_input: tagList,
            ...venueMap.payloadFields,
        };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr(null);
        setSubmitting(true);
        try {
            const payload = buildPayload(bodyMarkdown);
            await api.patch(`/api/events/${id}/`, payload);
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
    // ===== メイン画像アップロード =====

    const triggerFileSelect = () => {
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
            fileInputRef.current.click();
        }
    };

    const handleSelectFile = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setImageErr(null);

        // 簡易バリデーション（バックエンド validators と合わせる）
        const maxBytes = 15 * 1024 * 1024;
        if (file.size > maxBytes) {
            setImageErr("ファイルサイズが大きすぎます（最大 15MB）。");
            return;
        }
        if (!/\.(jpe?g|png)$/i.test(file.name)) {
            setImageErr("拡張子が不正です（jpg / jpeg / png）。");
            return;
        }

        setImageUploading(true);
        try {
            const fd = new FormData();
            fd.append("main_image", file);

            const { data } = await api.post(
                `/api/events/${id}/images/main/`,
                fd,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                }
            );

            // API は { id, main_image: absolute_url } を返す
            setMainImage(data.main_image || null);
        } catch (e) {
            const detail = e?.response?.data?.detail;
            if (Array.isArray(detail)) {
                setImageErr(detail.join(" / "));
            } else {
                setImageErr(detail || "画像アップロードに失敗しました");
            }
        } finally {
            setImageUploading(false);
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
            <div className="max-w-5xl mx-auto py-6">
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

                    {/* マップ機能（任意） */}
                    <div>
                        <EventVenueMapAccordion
                            mapAccordionValue={venueMap.mapAccordionValue}
                            setMapAccordionValue={venueMap.setMapAccordionValue}
                            mapEnabled={venueMap.mapEnabled}
                            onToggleMapEnabled={venueMap.handleToggleMapEnabled}
                            venuePostalCode={venueMap.venuePostalCode}
                            onChangePostalCode={venueMap.handlePostalCodeChange}
                            venueAddress={venueMap.venueAddress}
                            onGeocode={venueMap.geocode}
                            geocodeSubmitting={venueMap.geocodeSubmitting}
                            geocodeError={venueMap.geocodeError}
                            latitude={venueMap.latitude}
                            onChangeLatitude={venueMap.setLatitude}
                            longitude={venueMap.longitude}
                            onChangeLongitude={venueMap.setLongitude}
                            onChangeLatLng={(lat, lng) => {
                                venueMap.setLatitude(String(lat));
                                venueMap.setLongitude(String(lng));
                            }}
                            venueDescription={venueMap.venueDescription}
                            onChangeVenueDescription={venueMap.setVenueDescription}
                        />
                    </div>

                    {/* メイン画像 & 公開設定 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                            メイン画像 & 公開設定
                        </label>
                        {/* 公開不可の警告 */}
                        {isPastEvent && (
                            <div className="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                                このイベントは開催日時がすべて過去のため、公開と編集を保存することはできません。<br />
                                イベント作成から新規で作り直しをお願いします。
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-3 md:gap-6 p-4 border rounded-2xl bg-white shadow-sm">

                            {/* --- メイン画像プレビュー --- */}
                            <div className="col-span-1 flex flex-col items-center">
                                <div className="w-full aspect-video rounded-xl border border-gray-200 bg-gray-100 overflow-hidden flex items-center justify-center">
                                    {mainImage ? (
                                        <img
                                            src={mainImage}
                                            alt={title || "main image"}
                                            className="object-cover w-full h-full"
                                        />
                                    ) : (
                                        <span className="text-xs text-gray-400">No Image</span>
                                    )}
                                </div>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    hidden
                                    onChange={handleSelectFile}
                                />

                                <button
                                    type="button"
                                    onClick={triggerFileSelect}
                                    disabled={imageUploading}
                                    className="mt-3 w-full rounded-md bg-white border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
                                >
                                    {imageUploading ? "アップロード中..." : "画像を変更する"}
                                </button>

                                {imageErr && (
                                    <p className="mt-1 text-xs text-red-600">{imageErr}</p>
                                )}
                            </div>
                            {/* --- 公開設定（トグル） --- */}
                            <div className="col-span-2 flex flex-col justify-center">
                                <p className="text-sm font-medium text-gray-800 m-0">推奨画像</p>
                                <p className="mt-0 text-[11px] text-gray-500">
                                    jpg / jpeg / png ・ 最大 15MB
                                    <br /> 推奨アスペクト比 16:9or4:3
                                    <br />推奨解像度 1280x720px以上
                                </p>
                                <p className="text-sm font-medium text-gray-800 mb-2">公開設定</p>

                                <label className="flex items-center gap-3 cursor-pointer">
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            checked={isPublished}
                                            onChange={(e) => setIsPublished(e.target.checked)}
                                            className="sr-only peer"
                                            disabled={isPastEvent}
                                        />
                                        <div className="w-12 h-6 bg-gray-300 peer-checked:bg-indigo-600 rounded-full transition-all"></div>
                                        <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-all peer-checked:translate-x-6"></div>
                                    </div>
                                    <span className="text-sm text-gray-900 select-none">
                                        {isPublished ? "公開中" : "非公開"}
                                    </span>
                                </label>

                                <p className="mt-2 text-xs text-gray-500 leading-relaxed">
                                    「公開中」にするとイベント一覧に表示され、誰でも閲覧可能になります。
                                    <br />※ 初めての公開時を起点に、それ以降の編集は編集日時が更新されます。
                                </p>
                            </div>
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
                                disabled={submitting || isPastEvent}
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