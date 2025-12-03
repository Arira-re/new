import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import api from "../../api/client";
import Seo from "../../components/Seo";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { useAuth } from "../../contexts/useAuth";
import EventCommentsPanel from "../../components/event/EventCommentsPanel";

export default function EventDetailPage() {
    const { id } = useParams();
    const { user, isAuthenticated } = useAuth();
    const [eventData, setEventData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [csvErr, setCsvErr] = useState(null);

    // モバイルオーバーレイ制御
    const [mobileOpen, setMobileOpen] = useState(false);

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

    // occurrences（配列）から「現在コメント開放中か」を判定する
    const now = new Date();
    const isCommentOpen = Array.isArray(occurrences) && occurrences.some((occ) => {
        if (!occ?.comment_open_start || !occ?.comment_open_end) return false;
        const start = new Date(occ.comment_open_start);
        const end = new Date(occ.comment_open_end);
        return start <= now && now < end;
    });

    return (
        <>
            <Seo
                title={title}
                description={body_markdown?.slice(0, 120) || "イベント詳細"}
            />

            <article className="max-w-5xl mx-auto py-6">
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

                {/* レイアウト：PCは2カラム(コメントは右側)、モバイルは本文上にオーバーレイ */}
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
                    {/* 左カラム（本文・開催予定） */}
                    <div className="space-y-6">
                        {occurrences && occurrences.length > 0 && (
                            <section className="mb-2">
                                <h2>開催予定</h2>
                                <div className="mt-2 space-y-2 text-sm text-gray-800">
                                    {occurrences.map((occ) => {
                                        const start = new Date(occ.start_at).toLocaleString("ja-JP", {
                                            timeZone: "Asia/Tokyo",
                                        });
                                        const end = new Date(occ.end_at).toLocaleString("ja-JP", {
                                            timeZone: "Asia/Tokyo",
                                        });
                                        return (
                                            <div
                                                key={occ.id}
                                                className="rounded-md border border-gray-200 bg-white px-3 py-2"
                                            >
                                                <div>{start} 〜 {end}</div>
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
                    </div>

                    {/* 右カラム: PCでのみ常時表示（開催期間内のみ表示） */}
                    <div className="hidden md:block h-[640px]">
                        {isCommentOpen ? (
                            <EventCommentsPanel eventId={Number(id)} />
                        ) : (
                            // 非表示時はプレースホルダを入れてレイアウト崩れ防止（要らなければ空に）
                            <div className="rounded-xl border border-gray-100 bg-gray-50 h-full flex items-center justify-center text-sm text-gray-400">
                                コメントは現在利用できません
                            </div>
                        )}
                    </div>
                </div>

                {/* モバイル：固定ボタン（右下） + オーバーレイ */}
                {/*
                    - モバイルではボタンを画面右下に固定 (md:hidden)
                    - ボタンは isCommentOpen のときだけ表示
                    - 押すと overlay を表示（EventCommentsPanel を isOverlay モードで表示）
                */}
                {isCommentOpen && (
                    <>
                        {/* 固定ボタン（モバイル専用） */}
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="md:hidden fixed right-4 bottom-5 z-50 inline-flex items-center justify-center rounded-full bg-indigo-600 p-3 shadow-lg text-white"
                            aria-label="コメントを表示"
                        >
                            コメント
                        </button>

                        {/* オーバーレイ */}
                        {mobileOpen && (
                            <div className="md:hidden fixed inset-0 z-50 flex flex-col items-center justify-start">
                                {/* 半透明の背景 */}
                                <div
                                    className="absolute inset-0 bg-black/40"
                                    onClick={() => setMobileOpen(false)}
                                />

                                {/* パネル（中央寄せ + 左右均等の余白） */}
                                <div className="relative w-full max-w-xl mt-16 flex justify-center">
                                    <EventCommentsPanel
                                        eventId={Number(id)}
                                        isOverlay={true}
                                        onClose={() => setMobileOpen(false)}
                                    />
                                </div>
                            </div>
                        )}
                    </>
                )}
            </article>
        </>
    );
}