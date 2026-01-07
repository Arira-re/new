import { useState } from "react";
import api from "@/api/client";
import { useAuth } from "@/contexts/useAuth";

function BookmarkIcon({ filled }) {
    // シンプルなブックマークアイコン（SVG）
    // filled=true で中塗り（黒）、false で枠線のみ
    return (
        <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            aria-hidden="true"
            fill={filled ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
        >
            <path
                d="M6 4.75C6 3.784 6.784 3 7.75 3h8.5C17.216 3 18 3.784 18 4.75V21l-6-3.5L6 21V4.75z"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/**
 * BookmarkButton
 * props:
 * - eventId: number (必須)
 * - initialBookmarked: boolean
 * - variant: "card" | "detail"
 * - onChanged?: (nextBool) => void
 *
 * API想定:
 * - POST   /api/events/bookmarks/   body: { event_id }
 * - DELETE /api/events/bookmarks/:eventId/
 */
export default function BookmarkButton({
    eventId,
    initialBookmarked = false,
    variant = "detail",
    onChanged,
    className = "",
}) {
    const { isAuthenticated } = useAuth();
    const [bookmarked, setBookmarked] = useState(!!initialBookmarked);
    const [busy, setBusy] = useState(false);

    const sizeClass =
        variant === "card"
            ? "h-9 w-9"
            : "h-12 w-12"; // コメントボタンに合わせる想定

    const handleClick = async (e) => {
        // Link のクリックを阻止（EventCard内で必要）
        e?.preventDefault?.();
        e?.stopPropagation?.();

        if (!isAuthenticated) {
            // 既存導線に合わせてログインへ
            window.location.href = "/login";
            return;
        }
        if (!eventId || busy) return;

        setBusy(true);
        try {
            if (!bookmarked) {
                await api.post("/api/events/bookmarks/create/", { event_id: eventId });
                setBookmarked(true);
                onChanged?.(true);
            } else {
                await api.delete(`/api/events/bookmarks/${eventId}/`);
                setBookmarked(false);
                onChanged?.(false);
            }
        } catch (err) {
            const msg =
                err?.response?.data?.detail ||
                "ブックマークの更新に失敗しました。";
            alert(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setBusy(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={busy}
            aria-label={bookmarked ? "ブックマーク解除" : "ブックマークする"}
            className={
                [
                    "inline-flex items-center justify-center rounded-full shadow-lg",
                    "border border-gray-200 bg-white/95 text-gray-900 hover:bg-white",
                    "disabled:opacity-50",
                    sizeClass,
                    className,
                ].join(" ")
            }
        >
            <span className={bookmarked ? "text-gray-900" : "text-gray-700"}>
                <BookmarkIcon filled={bookmarked} />
            </span>
        </button>
    );
}