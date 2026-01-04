import React, { useState } from "react";
import api from "@/api/client";
import { Link } from "react-router-dom";

function StatusBox({ status }) {
    const text =
        status === "deleted"
            ? "この記事は削除されました"
            : status === "private"
                ? "この記事は非公開です"
                : null;

    if (!text) return null;

    return (
        <div className="flex h-full w-full items-center justify-center bg-gray-100 text-xs text-gray-600 px-3 text-center">
            {text}
        </div>
    );
}

export default function BookmarkRow({ item, onRemoved }) {
    const { status, event } = item || {};
    const eventId = event?.id;

    const title = event?.title || "";
    const authorName = event?.author?.username || "unknown";
    const authorImg = event?.author?.profile_image || "https://placehold.co/40x40";
    const mainImage = event?.main_image || null;

    const [busy, setBusy] = useState(false);

    const handleRemove = async () => {
        if (!eventId || busy) return;
        setBusy(true);
        try {
            await api.delete(`/api/events/bookmarks/${eventId}/`);
            onRemoved?.(eventId);
        } catch (e) {
            const msg =
                e?.response?.data?.detail || "ブックマークの削除に失敗しました。";
            alert(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setBusy(false);
        }
    };

    const Content = (
        <div className="flex items-center gap-3 p-3">
            {/* 左：画像 */}
            <div className="h-20 w-32 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-50">
                {status === "ok" ? (
                    mainImage ? (
                        <img
                            src={mainImage}
                            alt={title}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                            No Image
                        </div>
                    )
                ) : (
                    <StatusBox status={status} />
                )}
            </div>

            {/* 中央：タイトル + 作者 */}
            <div className="min-w-0 flex-1">
                <p className="m-0 line-clamp-2 text-sm font-semibold text-gray-900">
                    {status === "ok" ? title : status === "private" ? "非公開のイベント" : "削除済みのイベント"}
                </p>

                <div className="mt-2 flex items-center gap-2 text-xs text-gray-600">
                    <img
                        src={authorImg}
                        alt={authorName}
                        className="h-6 w-6 rounded-full object-cover border border-gray-200"
                    />
                    <span className="truncate">{authorName}</span>
                </div>
            </div>

            {/* 右：削除ボタン */}
            <div className="shrink-0">
                <button
                    type="button"
                    onClick={handleRemove}
                    disabled={busy}
                    className="inline-flex items-center justify-center rounded-md border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                    {busy ? "削除中..." : "削除"}
                </button>
            </div>
        </div>
    );

    // status=ok のときだけ Link にする（それ以外はリンクなし）
    if (status === "ok") {
        return (
            <Link
                to={`/events/${eventId}`}
                className="block rounded-lg border border-gray-200 bg-white shadow-sm hover:bg-gray-50 transition-colors"
            >
                {Content}
            </Link>
        );
    }

    return (
        <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
            {Content}
        </div>
    );
}