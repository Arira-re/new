import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import api from "../../api/client";
import Seo from "../../components/Seo";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { useAuth } from "../../contexts/useAuth";

export default function EventDetailPage() {
    const { id } = useParams();
    const { user, isAuthenticated } = useAuth();
    const [eventData, setEventData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [csvErr, setCsvErr] = useState(null);

    useEffect(() => {
        (async () => {
            setLoading(true);
            setErr(null);
            try {
                const { data } = await api.get(`/api/events/${id}/`);
                setEventData(data);
            } catch (e) {
                const msg =
                    e?.response?.status === 404
                        ? "イベントが見つかりませんでした。"
                        : "イベントの取得に失敗しました。";
                setErr(msg);
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    if (loading) {
        return <p>読み込み中...</p>;
    }

    if (err) {
        return <p className="text-red-600">{err}</p>;
    }

    if (!eventData) {
        return <p>イベント情報がありません。</p>;
    }

    const {
        title,
        body_markdown,
        main_image,
        organizer,
        organizer_username,
        recurrence_kind,
        tags,
        occurrences,
        updated_at,
        public_at,
        is_archived,
    } = eventData;

    const createdDate = public_at
        ? new Date(public_at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })
        : "";
    const updatedDate = updated_at
        ? new Date(updated_at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })
        : "";

    // 投稿日と更新日が異なるかどうか
    const isUpdated =
        public_at &&
        updated_at &&
        new Date(public_at).getTime() !== new Date(updated_at).getTime();

    const isOwner =
        isAuthenticated && organizer && Number(user?.id) === Number(organizer);

    const handleDownloadComments = async () => {
        setCsvErr(null);
        try {
            const res = await api.get(`/api/events/${id}/comments/export/`, {
                responseType: "blob",
            });
            const blob = new Blob([res.data], { type: "text/csv;charset=utf-8" });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `event_${id}_comments.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (e) {
            const msg =
                e?.response?.data?.detail ||
                "コメントデータのダウンロードに失敗しました。";
            setCsvErr(Array.isArray(msg) ? msg.join(" / ") : msg);
        }
    };

    return (
        <>
            <Seo
                title={title}
                description={body_markdown?.slice(0, 120) || "イベント詳細"}
            />

            <article className="max-w-4xl mx-auto py-6">
                <header className="mb-6">
                    <h1>{title}</h1>

                    {is_archived && (
                        <p className="mt-1 inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                            アーカイブ済み（開催終了）
                        </p>
                    )}

                    <div className="mt-2 text-sm text-gray-600">
                        <span>主催: {organizer_username}</span>
                        <span className="mx-2">/</span>
                        <span>パターン: {recurrence_kind}</span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2">
                        {tags?.map((tag) => (
                            <span
                                key={tag.id}
                                className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                            >
                                {tag.name}
                            </span>
                        ))}
                    </div>

                    {/* 投稿日・更新日 */}
                    <div className="mt-2 text-xs text-gray-500">
                        {createdDate && <span>投稿日: {createdDate}</span>}
                        {isUpdated && updatedDate && (
                            <span className="ml-2">更新日: {updatedDate}</span>
                        )}
                    </div>

                    {main_image && (
                        <div className="mt-4">
                            <img
                                src={main_image}
                                alt={title}
                                className="aspect-video object-cover rounded-md border border-gray-200"
                            />
                        </div>
                    )}

                    {isOwner && is_archived && (
                        <div className="mt-4">
                            <button
                                type="button"
                                onClick={handleDownloadComments}
                                className="inline-flex items-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-50"
                            >
                                コメントをCSVでダウンロード
                            </button>
                            {csvErr && (
                                <p className="mt-1 text-xs text-red-600 whitespace-pre-line">
                                    {csvErr}
                                </p>
                            )}
                        </div>
                    )}

                </header>

                {occurrences && occurrences.length > 0 && (
                    <section className="mb-8">
                        <h2>開催予定</h2>
                        <div className="mt-2 space-y-2 text-sm text-gray-800">
                            {occurrences.map((occ) => {
                                const start = new Date(occ.start_at).toLocaleString(
                                    "ja-JP",
                                    { timeZone: "Asia/Tokyo" }
                                );
                                const end = new Date(occ.end_at).toLocaleString(
                                    "ja-JP",
                                    { timeZone: "Asia/Tokyo" }
                                );
                                return (
                                    <div
                                        key={occ.id}
                                        className="rounded-md border border-gray-200 bg-white px-3 py-2"
                                    >
                                        <div>
                                            {start} 〜 {end}
                                        </div>
                                        {occ.is_canceled && (
                                            <div className="mt-1 text-xs text-red-600">
                                                この回はキャンセルされています
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                <section className="prose max-w-none">
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeRaw, rehypeSanitize]}
                    >
                        {body_markdown}
                    </ReactMarkdown>
                </section>
            </article>
        </>
    );
}