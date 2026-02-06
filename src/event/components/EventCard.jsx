import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "@/api/client";
import BookmarkButton from "./bookmark/BookmarkButton";
/**
 * EventCard
 * - variant="default": 一般一覧用
 *   - 画像
 *   - 下: 左上タイトル / 左下公開日 / 右下ユーザー名
 * - variant="profile": プロフィールページ用
 *   - 下: 左上タイトル / 左下編集ボタン / 右下公開トグル
 */
function EventCard({ event, variant = "default", onChanged }) {
    const {
        id,
        title,
        main_image,
        author,
        created_at,
        is_published,
        is_archived,
        next_occurrence,
        is_bookmarked,
    } = event;

    const authorName = author?.username ?? "unknown";
    const profileImage = author?.profile_image || "https://placehold.co/40x40";

    const [publishing, setPublishing] = useState(false);
    const [localPublished, setLocalPublished] = useState(!!is_published);

    const displayDate = created_at
        ? new Date(created_at).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" })
        : "";

    const isPastEvent = !next_occurrence;

    const handleTogglePublish = async () => {
        if (publishing || is_archived || isPastEvent) return;
        const next = !localPublished;

        // 初回公開確認ダイアログ（public_at をまだ受け取っていないので、暫定で「非公開→公開になるとき」に常に確認する仕様）
        if (next) {
            const ok = window.confirm("このイベントを公開します。よろしいですか？");
            if (!ok) return;
        }

        setPublishing(true);
        try {
            await api.patch(`/api/events/${id}/publish/`, {
                is_published: next,
            });
            setLocalPublished(next);
            if (onChanged) onChanged({ ...event, is_published: next });
        } catch (e) {
            const msg = e?.response?.data?.detail || "公開状態の変更に失敗しました。";
            alert(msg);
        } finally {
            setPublishing(false);
        }
    };

    const renderBottomDefault = () => (
        <div className="mt-2 flex flex-col flex-1">
            {/* タイトル */}
            <Link
                to={`/events/${id}`}
                className="line-clamp-2 text-sm font-semibold text-gray-900 hover:text-indigo-600"
            >
                {title}
            </Link>

            {/* 下段: 左下 公開日 / 右下 ユーザー名 */}
            <div className="mt-auto pt-2 flex items-center justify-between text-[11px] text-gray-600">
                <span>{displayDate && `公開日: ${displayDate}`}</span>
                <div className="flex items-center gap-1">
                    <img
                        src={profileImage}
                        alt={authorName}
                        className="h-5 w-5 rounded-full object-cover border border-gray-200"
                        loading="lazy"
                        decoding="async"
                    />
                    <span>{authorName}</span>
                </div>
            </div>
        </div>
    );

    const renderBottomProfile = () => (
        <div className="mt-2 flex flex-col flex-1">

            {/* タイトル + 公開ステータス */}
            <div className="mx-1 flex items-center justify-between">
                <Link
                    to={`/events/${id}`}
                    className="line-clamp-2 text-sm font-semibold text-gray-900 hover:text-indigo-600 max-w-[70%]"
                >
                    {title}
                </Link>

                <span
                    className={
                        "text-xs font-medium select-none " +
                        (localPublished ? "text-indigo-700" : "text-gray-500")
                    }
                >
                    {localPublished ? "公開中" : "非公開"}
                </span>
            </div>

            {/* 下段：編集 + トグル */}
            <div className="mt-auto pt-2 flex items-center justify-between text-xs">

                <Link
                    to={`/events/${id}/edit`}
                    className="inline-flex items-center rounded-md border border-gray-300 px-2 py-1 text-[11px] text-gray-700 hover:bg-gray-50"
                >
                    編集
                </Link>

                <label className="flex items-center gap-2 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={localPublished}
                        onChange={handleTogglePublish}
                        className="sr-only peer"
                        disabled={publishing || is_archived || isPastEvent}
                    />
                    <div className="w-11 h-6 bg-gray-300 rounded-full transition-colors peer-checked:bg-indigo-600 relative">
                        <div
                            className={
                                "absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform " +
                                (localPublished ? "translate-x-5" : "")
                            }
                        ></div>
                    </div>
                </label>
            </div>
        </div>
    );

    return (
        <article className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <Link to={`/events/${id}`} className="relative block aspect-4/3 bg-gray-100 overflow-hidden">
                {main_image ? (
                    <img
                        src={main_image}
                        alt={title}
                        className="h-full w-full object-cover transition-transform duration-200 hover:scale-105"
                        loading="lazy"
                        decoding="async"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
                        No Image
                    </div>
                )}

                {/* 画像右下：ブックマークボタン */}
                {variant === "default" && (
                    <div className="absolute right-2 bottom-2">
                        <BookmarkButton
                            eventId={id}
                            initialBookmarked={!!is_bookmarked}
                            variant="card"
                        />
                    </div>
                )}
            </Link>

            <div className="flex flex-1 flex-col px-3 py-2">
                {variant === "profile" ? renderBottomProfile() : renderBottomDefault()}
            </div>
        </article>
    );
}
export default React.memo(EventCard);