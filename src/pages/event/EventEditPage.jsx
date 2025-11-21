import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import api from "../../api/client";
import Seo from "../../components/Seo";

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

    // 本文画像アップロード用
    const fileInputRef = useRef(null);
    const [imageUploading, setImageUploading] = useState(false);
    const [imageUploadError, setImageUploadError] = useState(null);

    // 初期ロード：既存イベントを取得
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

    const buildPayload = () => {
        const tagList = tagInput
            .split(",")
            .map((name) => name.trim())
            .filter(Boolean);

        // backend 側は tags_input を受けるのでここだけ注意
        return {
            title,
            body_markdown: bodyMarkdown,
            is_published: isPublished,
            tags_input: tagList,
        };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr(null);
        setSubmitting(true);

        try {
            const payload = buildPayload();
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

    // === 本文用画像アップロード ===

    const handleClickImageUpload = () => {
        setImageUploadError(null);
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleChangeImageFile = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setImageUploadError(null);
        setImageUploading(true);
        try {
            const formData = new FormData();
            formData.append("image", file);
            // alt_text を別途入力させたい場合はフォームを増やす。今は空でOK。
            // formData.append("alt_text", altText);

            const { data } = await api.post(
                `/api/events/${id}/body-images/`,
                formData,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                }
            );

            if (data.image_url) {
                const altText = data.alt_text || "";
                const markdownToInsert = `\n\n![${altText}](${data.image_url})\n\n`;
                setBodyMarkdown((prev) => (prev || "") + markdownToInsert);
            }
        } catch (e) {
            const d = e?.response?.data;
            if (d && typeof d === "object") {
                const lines = [];
                Object.entries(d).forEach(([field, msgs]) => {
                    const joined = Array.isArray(msgs) ? msgs.join(" / ") : String(msgs);
                    lines.push(`${field}: ${joined}`);
                });
                setImageUploadError(lines.join("\n"));
            } else {
                const msg =
                    e?.response?.data?.detail ||
                    "本文用画像のアップロードに失敗しました。";
                setImageUploadError(Array.isArray(msg) ? msg.join(" / ") : msg);
            }
        } finally {
            setImageUploading(false);
            e.target.value = "";
        }
    };

    if (loading) {
        return <p>読み込み中...</p>;
    }

    if (initialLoadError) {
        return <p className="text-red-600">{initialLoadError}</p>;
    }

    return (
        <>
            <Seo
                title="イベント編集"
                description="既存のイベント内容を編集します。開催パターンと日程は編集できません。"
            />

            <div className="max-w-4xl mx-auto py-6">
                <h1>イベント編集</h1>

                {/* 開催パターン・日程（読み取り専用） */}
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
                                            {occ.is_canceled && <span className="ml-1 text-red-500">(キャンセル)</span>}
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
                        />
                    </div>

                    {/* タグ（カンマ区切り） */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            タグ
                        </label>
                        <input
                            type="text"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            placeholder="例: 勉強会, オンライン, 初心者歓迎"
                            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            カンマ区切りで複数のタグを入力できます。
                        </p>
                    </div>

                    {/* 公開フラグ */}
                    <div className="flex items-center gap-2">
                        <input
                            id="is_published"
                            type="checkbox"
                            checked={isPublished}
                            onChange={(e) => setIsPublished(e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <label htmlFor="is_published" className="font-medium text-gray-900">
                            公開する
                        </label>
                    </div>

                    {/* 本文（Markdown 入力 + プレビュー） */}
                    <div>
                        <div className="flex items-center justify-between mb-1">
                            <label className="block text-sm font-medium text-gray-900">
                                本文（Markdown対応）
                            </label>

                            {/* 本文画像アップロードボタン */}
                            <button
                                type="button"
                                onClick={handleClickImageUpload}
                                disabled={imageUploading}
                                className="inline-flex items-center justify-center rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            >
                                {imageUploading ? "画像アップロード中..." : "画像をアップロードして挿入"}
                            </button>
                        </div>

                        {/* 画像アップロード用 hidden input */}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleChangeImageFile}
                        />
                        {imageUploadError && (
                            <p className="mt-1 text-xs text-red-600 whitespace-pre-line">
                                {imageUploadError}
                            </p>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-1">
                            {/* 編集エリア */}
                            <textarea
                                value={bodyMarkdown}
                                onChange={(e) => setBodyMarkdown(e.target.value)}
                                rows={14}
                                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                placeholder="# イベント概要 を編集してください"
                            />

                            {/* プレビュー */}
                            <div className="border border-gray-200 rounded-md bg-white p-3 overflow-auto">
                                <p className="text-xs text-gray-500 mb-2">プレビュー</p>
                                <div className="prose max-w-none">
                                    {bodyMarkdown ? (
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {bodyMarkdown}
                                        </ReactMarkdown>
                                    ) : (
                                        <p className="text-gray-400 text-sm">
                                            Markdown のプレビューがここに表示されます。
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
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
                                {submitting ? "更新中..." : "保存する"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}