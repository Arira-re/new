import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import api from "@/api/client";
import Seo from "@/ui/Seo";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { useAuth } from "@/contexts/auth/useAuth";
import EventCommentsPanel from "@/event/components/EventCommentsPanel";
import { isCommentOpenByOccurrences } from "@/event/utils/comments";
import BookmarkButton from "@/event/components/bookmark/BookmarkButton";

export default function EventDetailPage() {
    const { id } = useParams();
    const { user, isAuthenticated } = useAuth();
    const [eventData, setEventData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [csvErr, setCsvErr] = useState(null);

    // モバイルオーバーレイ制御
    const [mobileOpen, setMobileOpen] = useState(false);

    // 2xl以上専用: 右側にオーバーレイでコメントを出す
    const [is2xl, setIs2xl] = useState(false);
    // 2xl上での表示/非表示フラグ（非表示のときは右下のボタンで再表示）
    const [desktopOverlayOpen, setDesktopOverlayOpen] = useState(false);

    useEffect(() => {
        // ブレークポイント監視 (Tailwind の 2xl = 1536px)
        if (typeof window === "undefined" || !window.matchMedia) return;
        const mq = window.matchMedia("(min-width:1536px)");
        const handler = (e) => setIs2xl(e.matches);
        setIs2xl(mq.matches);
        if (mq.addEventListener) mq.addEventListener("change", handler);
        else mq.addListener(handler);
        return () => {
            if (mq.removeEventListener) mq.removeEventListener("change", handler);
            else mq.removeListener(handler);
        };
    }, []);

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

    // isCommentOpen の判定（occurrences が来てから）
    const occurrences = eventData?.occurrences;
    const isCommentOpen = isCommentOpenByOccurrences(occurrences);

    // desktopOverlayOpen の初期／変更挙動:
    // - コメントが開放されていればデフォルトで表示（ただし初回読み込み時のみ自動で開く）
    // - コメントが閉じられたら自動で非表示にする
    useEffect(() => {
        if (!isCommentOpen) {
            setDesktopOverlayOpen(false);
            return;
        }
        // コメント開放時、2xlにいるときは自動で開く（ただし既にユーザーが閉じている場合は尊重する）
        // 初期は true にする
        setDesktopOverlayOpen((prev) => (prev ? prev : true));
    }, [isCommentOpen]);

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
        tags,
        updated_at,
        public_at,
        is_archived,
        can_download_comments,
        download_window_from,
        download_window_until,
        is_bookmarked,
    } = eventData;

    const buildTagSearchUrl = (tagName) => {
        const name = (tagName ?? "").trim();
        return `/events?mode=tag&tags=${encodeURIComponent(name)}`;
    };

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

    // 開催中は「主催者向け操作（DL/設定）」を無効にする
    const isOwner =
        isAuthenticated && organizer && Number(user?.id) === Number(organizer);
    const isOwnerActionsDisabled = isOwner && isCommentOpen;

    const handleDownloadComments = async () => {
        setCsvErr(null);
        // UI側でも開催中はブロック
        if (isOwnerActionsDisabled) {
            setCsvErr("開催中はコメントをダウンロードできません。終了後にお試しください。");
            return;
        }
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

    const gridClass = `mt-6 grid grid-cols-1 gap-6 ${isCommentOpen && !is2xl ? 'md:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]' : 'md:grid-cols-1'}`;

    return (
        <>
            <Seo
                title={title}
                description={body_markdown?.slice(0, 120) || "イベント詳細"}
            />

            <article className="max-w-3xl mx-auto relative">
                <header className="mb-6">
                    <h1>{title}</h1>

                    {is_archived && (
                        <p className="mt-1 inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                            アーカイブ済み（開催終了）
                        </p>
                    )}

                    <div className="flex items-center justify-between">
                        <div className="flex-row">
                            <div className="mt-2 text-sm text-gray-600">
                                <Link
                                    to={`/users/${organizer}`}
                                    className="font-medium hover:underline">主催者:{organizer_username}</Link>
                            </div>
                            {/* 投稿日・更新日 */}
                            <div className="mt-2 text-xs text-gray-500">
                                {createdDate && <span>投稿日: {createdDate}</span>}
                                {isUpdated && updatedDate && (
                                    <span className="ml-2">更新日: {updatedDate}</span>
                                )}
                            </div>
                        </div>

                        {/* PCブックマークボタン */}
                        <div className="2xl:block hidden">
                            <BookmarkButton
                                eventId={Number(id)}
                                initialBookmarked={!!is_bookmarked}
                                variant="detail"
                            />
                        </div>
                    </div>
                    {main_image && (
                        <div className="mt-4">
                            <img
                                src={main_image}
                                alt={title}
                                className="aspect-video object-cover rounded-md border border-gray-200"
                                loading="lazy"
                                decoding="async"
                            />
                        </div>
                    )}

                    <div className="mt-2 flex flex-wrap gap-2">
                        {tags?.map((tag) => (
                            <Link
                                key={tag.id}
                                to={buildTagSearchUrl(tag?.name)}
                                className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100 hover:underline"
                                title={`#${tag?.name}`}
                            >
                                #{tag?.name}
                            </Link>
                        ))}
                    </div>

                    {/* 主催者用: コメントDLコントロール（DL可能期間内のみボタン表示） */}
                    {isOwner && (
                        <div className="mt-4 space-y-2 text-xs text-gray-800">

                            {/* DLボタン: 表示自体は can_download_comments のまま、開催中は disabled */}
                            {can_download_comments && (
                                <div className="mt-3">
                                    <button
                                        type="button"
                                        onClick={handleDownloadComments}
                                        disabled={isOwnerActionsDisabled}
                                        className={
                                            "inline-flex items-center rounded-md px-3 py-2 text-xs font-semibold " +
                                            (isOwnerActionsDisabled
                                                ? "bg-gray-200 text-gray-500"
                                                : "bg-indigo-600 text-white hover:bg-indigo-500")
                                        }
                                        title={isOwnerActionsDisabled ? "開催中はダウンロードできません" : ""}
                                    >
                                        コメントをCSVでダウンロード
                                    </button>

                                    {csvErr && (
                                        <p className="mt-2 text-xs text-red-600 whitespace-pre-line">
                                            {csvErr}
                                        </p>
                                    )}

                                    {(download_window_from || download_window_until) && (
                                        <p className="mt-2 text-[11px] text-gray-500">
                                            ダウンロード可能期間:{" "}
                                            {download_window_from &&
                                                new Date(download_window_from).toLocaleString("ja-JP", {
                                                    timeZone: "Asia/Tokyo",
                                                })}
                                            {download_window_until ? (
                                                <>
                                                    {" ～ "}
                                                    {new Date(download_window_until).toLocaleString("ja-JP", {
                                                        timeZone: "Asia/Tokyo",
                                                    })}
                                                </>
                                            ) : (
                                                " 以降（最終回・無期限）"
                                            )}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </header>

                {/* レイアウト：md〜xl は従来の2カラム、2xl以上は左カラム幅いっぱいにし右にオーバーレイを浮かせる */}
                <div className={gridClass}>
                    {/* 左カラム（本文・開催予定） - コメントがないときはここが横幅いっぱいになる */}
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

                    {/* 右カラム: md〜xl では側欄として常時表示（開催期間内のみ） */}
                    {isCommentOpen && !is2xl && (
                        <div className="hidden md:block h-[640px]">
                            <EventCommentsPanel eventId={Number(id)} />
                        </div>
                    )}
                </div>

                {/* 2xl以上: 画面右にオーバーレイパネルを表示 */}
                {isCommentOpen && is2xl && desktopOverlayOpen && (
                    <div className="hidden 2xl:block fixed right-8 top-20 h-[90vh] w-[380px] z-40">
                        <div className="relative h-full">
                            {/* 左上の閉じるボタン（ユーザー指定） */}
                            <button
                                type="button"
                                onClick={() => setDesktopOverlayOpen(false)}
                                aria-label="コメントを閉じる"
                                className="px-1.5 absolute -left-7 top-1 inline-flex items-center justify-center rounded-full bg-white/90 border border-gray-200 text-sm text-gray-700 hover:bg-white shadow"
                            >
                                x
                            </button>

                            {/* パネル本体 */}
                            <div className="h-full ">
                                <EventCommentsPanel eventId={Number(id)} />
                            </div>
                        </div>
                    </div>
                )}

                {/* 2xl以上で非表示にしたときは画面右下に再表示用ボタンを出す */}
                {isCommentOpen && is2xl && !desktopOverlayOpen && (
                    <button
                        type="button"
                        onClick={() => setDesktopOverlayOpen(true)}
                        className="hidden 2xl:flex fixed right-8 bottom-8 z-50 items-center justify-center rounded-full bg-indigo-600 p-3 shadow-lg text-white"
                        aria-label="コメントを表示"
                    >
                        コメント
                    </button>
                )}

                {/* モバイル：固定ボタン（右下） + オーバーレイ */}
                {isCommentOpen && (
                    <>
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="md:hidden fixed right-4 bottom-20 z-50 inline-flex items-center justify-center rounded-full bg-indigo-600 p-3 shadow-lg text-white"
                            aria-label="コメントを表示"
                        >
                            コメント
                        </button>

                        {/* ブックマーク固定ボタン */}
                        <div className="2xl:hidden fixed right-4 bottom-5 z-50">
                            <BookmarkButton
                                eventId={Number(id)}
                                initialBookmarked={!!is_bookmarked}
                                variant="detail"
                            />
                        </div>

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