import { Link } from "react-router-dom";
import BookmarkButton from "@/event/components/bookmark/BookmarkButton";

function StatusBox({ status }) {
    const text =
        status === "deleted"
            ? "削除済み"
            : status === "private"
                ? "非公開"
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
                            loading="lazy"
                            decoding="async"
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

                {status === "ok" && (
                    <div className="mt-2 flex items-center gap-2 text-xs text-gray-600">
                        <img
                            src={authorImg}
                            alt={authorName}
                            className="h-6 w-6 rounded-full object-cover border border-gray-200"
                            loading="lazy"
                            decoding="async"
                        />
                        <span className="truncate">{authorName}</span>
                    </div>
                )}
            </div>
        </div>
    );

    // status=ok のときだけ Link にする（それ以外はリンクなし）
    if (status === "ok") {
        return (
            <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white shadow-sm">
                <Link
                    to={`/events/${eventId}`}
                    className="block flex-1"
                >
                    {Content}
                </Link>

                {/* 削除ボタン */}
                <div className="shrink-0 p-3">
                    <BookmarkButton
                        eventId={eventId}
                        initialBookmarked={true}
                        variant="row"
                        className="inline-flex items-center justify-center shadow-none rounded-md border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        onChanged={(booked) => {
                            if (!booked) onRemoved?.(eventId);
                        }}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
            {Content}
        </div>
    );
}