import React, { useEffect, useState } from "react";
import api from "@/api/client";
import { useAuth } from "@/contexts/auth/useAuth";

/**
 * props:
 * - eventId: number (必須)
 * - isOverlay: boolean (オーバーレイモード時は true。ヘッダに閉じるボタンを表示)
 * - onClose: function (オーバーレイから閉じるときに呼ばれる)
 *
 * このコンポーネントは自身でコメント一覧を取得・投稿・削除を行う。
 */
export default function EventCommentsPanel({
    eventId,
    isOverlay = false,
    onClose = null,
    canPost = true, // 追加: 投稿を外部制御
}) {
    const { isAuthenticated } = useAuth();
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [body, setBody] = useState("");
    const [posting, setPosting] = useState(false);
    const [deleteBusyIds, setDeleteBusyIds] = useState([]);

    const loadComments = async () => {
        setLoading(true);
        setErr(null);
        try {
            const { data } = await api.get(`/api/events/${eventId}/comments/`);
            setComments(Array.isArray(data) ? data : []);
        } catch (e) {
            const msg =
                e?.response?.data?.detail ||
                "コメントの取得に失敗しました。";
            setErr(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!eventId) return;
        loadComments();
    }, [eventId]);

    // overlay 表示時は外部で body スクロールを抑止することもあるが、
    // 念のためここでも制御（isOverlay が true の間 body overflow hidden にする）
    useEffect(() => {
        if (!isOverlay) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev || "";
        };
    }, [isOverlay]);

    const handleSubmit = async (e) => {
        e && e.preventDefault();
        if (!canPost) return;
        if (!body.trim()) return;
        setPosting(true);
        setErr(null);
        try {
            const { data } = await api.post(
                `/api/events/${eventId}/comments/`,
                { body }
            );
            // 末尾に追加
            setComments((prev) => [...prev, data]);
            setBody("");
            // スクロールを一番下に（オプション）
            // document.querySelector(`#event-comments-list-${eventId}`)?.scrollTo({ top: 999999, behavior: "smooth" });
        } catch (e) {
            const msg =
                e?.response?.data?.detail ||
                "コメントの投稿に失敗しました。";
            setErr(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setPosting(false);
        }
    };

    const handleDelete = async (commentId) => {
        if (!window.confirm("このコメントを削除しますか？")) return;
        setDeleteBusyIds((prev) => [...prev, commentId]);
        try {
            await api.delete(
                `/api/events/${eventId}/comments/${commentId}/`
            );
            setComments((prev) =>
                prev.filter((c) => c.id !== commentId)
            );
        } catch (e) {
            const msg =
                e?.response?.data?.detail ||
                "コメントの削除に失敗しました。";
            alert(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setDeleteBusyIds((prev) =>
                prev.filter((id) => id !== commentId)
            );
        }
    };

    return (
        <div
            className={
                "flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm " +
                (isOverlay ? "max-w-xl w-full h-[90vh] mx-4" : "h-full")
            }
            role="region"
            aria-label="コメント"
        >
            {/* ヘッダ */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200">
                <h2 className="text-sm font-semibold text-gray-900 m-0">コメント</h2>
                <div className="flex items-center gap-2">
                    {loading ? (
                        <span className="text-xs text-gray-500">読み込み中...</span>
                    ) : (
                        <span className="text-xs text-gray-500">{comments.length} 件</span>
                    )}
                    {isOverlay && (
                        <button
                            type="button"
                            onClick={() => onClose && onClose()}
                            className="text-xs text-gray-600 hover:text-gray-800 px-2 py-1"
                            aria-label="コメントを閉じる"
                        >
                            閉じる
                        </button>
                    )}
                </div>
            </div>

            {/* 本体（スクロール領域） */}
            <div id={`event-comments-list-${eventId}`} className="flex-1 overflow-y-auto px-4 py-2 space-y-2 text-sm">
                {err && (
                    <p className="text-xs text-red-600 whitespace-pre-line">{err}</p>
                )}

                {!loading && comments.length === 0 && !err && (
                    <p className="text-xs text-gray-500">まだコメントはありません。</p>
                )}

                {comments.map((c) => {
                    const created = c.created_at
                        ? new Date(c.created_at).toLocaleString("ja-JP", {
                            timeZone: "Asia/Tokyo",
                        })
                        : "";
                    const busy = deleteBusyIds.includes(c.id);

                    return (
                        <div
                            key={c.id}
                            className="relative rounded-md border border-gray-200 bg-gray-50 px-3 py-2"
                        >
                            {/* 右上削除ボタン */}
                            {c.can_delete && (
                                <button
                                    type="button"
                                    onClick={() => handleDelete(c.id)}
                                    disabled={busy}
                                    className="absolute right-1.5 top-1.5 text-[10px] text-gray-400 hover:text-red-500 disabled:opacity-40"
                                >
                                    削除
                                </button>
                            )}

                            <div className="flex items-center gap-2 mb-1">
                                {c.user?.profile_image ? (
                                    <img
                                        src={c.user.profile_image}
                                        alt={c.user.username}
                                        className="h-6 w-6 rounded-full object-cover border border-gray-200"
                                        loading="lazy"
                                        decoding="async"
                                    />
                                ) : (
                                    <div className="h-6 w-6 rounded-full bg-gray-300 flex items-center justify-center text-[10px] text-gray-700">
                                        {c.user?.username ? c.user.username[0].toUpperCase() : "?"}
                                    </div>
                                )}
                                <div className="flex flex-col">
                                    <span className="text-xs font-medium text-gray-800">
                                        {c.user?.username || "unknown"}
                                    </span>
                                    {created && (
                                        <span className="text-[10px] text-gray-500">{created}</span>
                                    )}
                                </div>
                            </div>

                            <p className="mt-0 text-xs text-gray-800 whitespace-pre-wrap">{c.body}</p>
                        </div>
                    );
                })}
            </div>

            {/* 投稿フォーム */}
            <div className="border-t border-gray-200 px-3 py-2">
                {isAuthenticated ? (
                    <form onSubmit={handleSubmit} className="space-y-1">
                        <textarea
                            maxLength={150}
                            rows={isOverlay ? 3 : 2}
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            placeholder={canPost ? "コメントを書く..." : "開催中のみコメントできます"}
                            disabled={!canPost}
                            className="w-full rounded-md border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] text-gray-400">150文字まで</span>
                            <div className="flex items-center gap-2">
                                {isOverlay && onClose && (
                                    <button type="button" onClick={() => onClose && onClose()}
                                        className="inline-flex items-center rounded-md border border-gray-300 bg-white px-3 py-1 text-xs text-gray-700 hover:bg-gray-50">
                                        キャンセル
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    disabled={posting || !body.trim() || !canPost}
                                    className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                                >
                                    {posting ? "送信中..." : "送信"}
                                </button>
                            </div>
                        </div>
                    </form>
                ) : (
                    <p className="text-xs text-gray-600">
                        <a href="/login" className="text-indigo-600 hover:text-indigo-500 underline">ログイン</a>
                        してコメントを書きましょう。
                    </p>
                )}
            </div>
        </div>
    );
}