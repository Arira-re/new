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
        <div className="flex h-full w-full items-center justify-center bg-gray-100 px-6 text-base text-gray-600 text-center font-medium">
            {text}
        </div>
    );
}

export default function BookmarkRow({ item, onRemoved }) {
    const { status, event } = item || {};
    const eventId = event?.id;

    const title = event?.title || "";
    const authorName = event?.author?.username || "unknown";
    const authorImg =
        event?.author?.profile_image || "https://placehold.co/80x80";
    const mainImage = event?.main_image || null;

    const Content = (
        <div className="flex items-center gap-8 p-8">
            {/* 左：画像 */}
            <div className="h-40 w-64 shrink-0 overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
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
                        <div className="flex h-full w-full items-center justify-center text-base text-gray-400">
                            No Image
                        </div>
                    )
                ) : (
                    <StatusBox status={status} />
                )}
            </div>

            {/* 中央：タイトル + 作者 */}
            <div className="min-w-0 flex-1">
                <p className="m-0 line-clamp-2 text-2xl font-extrabold text-gray-900">
                    {status === "ok"
                        ? title
                        : status === "private"
                        ? "非公開のイベント"
                        : "削除済みのイベント"}
                </p>

                {status === "ok" && (
                    <div className="mt-6 flex items-center gap-4 text-base text-gray-600">
                        <img
                            src={authorImg}
                            alt={authorName}
<<<<<<< HEAD
                            className="h-10 w-10 rounded-full object-cover border border-gray-200"
=======
                            className="h-6 w-6 rounded-full object-cover border border-gray-200"
                            loading="lazy"
                            decoding="async"
>>>>>>> 0a40ab5 (画像の遅延読み込みと非同期デコードを追加)
                        />
                        <span className="truncate font-medium">
                            {authorName}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );

    if (status === "ok") {
        return (
            <div className="flex items-center justify-between rounded-3xl border border-gray-200 bg-white shadow-lg hover:shadow-xl transition">
                <Link to={`/events/${eventId}`} className="block flex-1">
                    {Content}
                </Link>

                {/* ブックマーク解除 */}
                <div className="shrink-0 p-8">
                    <BookmarkButton
                        eventId={eventId}
                        initialBookmarked={true}
                        variant="row"
                        className="inline-flex items-center justify-center rounded-xl border border-gray-300 px-6 py-4 text-base font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        onChanged={(booked) => {
                            if (!booked) onRemoved?.(eventId);
                        }}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-3xl border border-gray-200 bg-white shadow-lg">
            {Content}
        </div>
    );
}
