import { Link } from "react-router-dom";

export default function EventCard({ event }) {
    const {
        id,
        title,
        main_image,
        author,
    } = event;

    const authorName = author?.username ?? "unknown";
    const profileImage = author?.profile_image || "https://placehold.co/40x40";

    return (
        <article className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <Link to={`/events/${id}`} className="block aspect-4/3 bg-gray-100 overflow-hidden">
                {main_image ? (
                    <img
                        src={main_image}
                        alt={title}
                        className="h-full w-full object-cover transition-transform duration-200 hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
                        No Image
                    </div>
                )}
            </Link>

            <div className="flex flex-1 flex-col px-3 py-2">
                {/* タイトル（長い場合は2行で折り返し） */}
                <Link
                    to={`/events/${id}`}
                    className="line-clamp-2 text-sm font-semibold text-gray-900 hover:text-indigo-600"
                >
                    {title}
                </Link>

                {/* 下部：右下に著者 */}
                <div className="mt-auto pt-2 flex justify-end">
                    <div className="flex items-center gap-2">
                        <img
                            src={profileImage}
                            alt={authorName}
                            className="h-7 w-7 rounded-full object-cover border border-gray-200"
                        />
                        <span className="text-xs text-gray-600">{authorName}</span>
                    </div>
                </div>
            </div>
        </article>
    );
}