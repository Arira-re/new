import React from "react";
import { Link } from "react-router-dom";
import { ExternalLink, MapPin, X } from "lucide-react";

function buildDetailUrl(event) {
    if (event?.detail_url) return event.detail_url;
    if (event?.id != null) return `/events/${event.id}`;
    return "/events";
}

function buildGoogleMapsUrl(lat, lng) {
    const q = `${lat},${lng}`;
    return `https://www.google.com/maps?q=${encodeURIComponent(q)}`;
}

function formatNextDate(nextEventDate) {
    if (!nextEventDate) return "";
    // API は YYYY-MM-DD を想定。文字列のままでも表示できるようにする
    if (typeof nextEventDate === "string") return nextEventDate;
    try {
        return new Date(nextEventDate).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" });
    } catch {
        return "";
    }
}

export default function EventMapOverlay({ event, open, onClose, isMobile }) {
    if (!open || !event) return null;

    const lat = Number(event.latitude);
    const lng = Number(event.longitude);
    const googleMapsUrl = Number.isFinite(lat) && Number.isFinite(lng) ? buildGoogleMapsUrl(lat, lng) : null;

    const title = event.title || "イベント";
    const tags = Array.isArray(event.tags) ? event.tags : [];
    const nextDate = formatNextDate(event.next_event_date);
    const detailUrl = buildDetailUrl(event);

    if (isMobile) {
        return (
            <div className="absolute inset-0 z-[1000] flex items-center justify-center">
                {/* 背景：半透明 + 背面操作ブロック */}
                <div
                    className="absolute inset-0 bg-black/50"
                    onClick={onClose}
                    role="button"
                    tabIndex={0}
                    aria-label="閉じる"
                />

                <section className="relative mx-4 w-full max-w-md rounded-xl bg-white shadow-xl border border-gray-200 overflow-hidden pointer-events-auto">
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white/90 hover:bg-gray-50"
                        aria-label="閉じる"
                    >
                        <X className="h-4 w-4" />
                    </button>

                    {event.main_image ? (
                        <img src={event.main_image} alt={title} className="h-44 w-full object-cover" loading="lazy" decoding="async" />
                    ) : (
                        <div className="h-44 w-full bg-gray-100" />
                    )}

                    <div className="p-4">
                        <Link to={detailUrl} className="block text-base font-semibold text-gray-900 hover:text-indigo-600">
                            {title}
                        </Link>

                        <div className="mt-2 flex flex-wrap gap-2">
                            {tags.map((t) => (
                                <span key={t} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                                    {t}
                                </span>
                            ))}
                        </div>

                        {nextDate && (
                            <div className="mt-3 text-sm text-gray-600">直近の開催日: {nextDate}</div>
                        )}

                        {event.venue_description && (
                            <p className="mt-3 text-sm text-gray-800 whitespace-pre-wrap">{event.venue_description}</p>
                        )}

                        {googleMapsUrl && (
                            <a
                                href={googleMapsUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-4 inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                title="Google Map を開く"
                            >
                                <MapPin className="h-4 w-4" />
                                Google Map
                                <ExternalLink className="h-4 w-4" />
                            </a>
                        )}
                    </div>
                </section>
            </div>
        );
    }

    // PC: 左側縦長オーバーレイ
    return (
        <aside className="absolute left-4 top-4 bottom-4 z-[1000] w-[360px] max-w-[calc(100%-2rem)] rounded-xl bg-white shadow-xl border border-gray-200 overflow-hidden pointer-events-auto">
            <button
                type="button"
                onClick={onClose}
                className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white/90 hover:bg-gray-50"
                aria-label="閉じる"
            >
                <X className="h-4 w-4" />
            </button>

            {event.main_image ? (
                <img src={event.main_image} alt={title} className="h-48 w-full object-cover" loading="lazy" decoding="async" />
            ) : (
                <div className="h-48 w-full bg-gray-100" />
            )}

            <div className="p-4 overflow-auto h-[calc(100%-12rem)]">
                <Link to={detailUrl} className="block text-lg font-semibold text-gray-900 hover:text-indigo-600">
                    {title}
                </Link>

                <div className="mt-2 flex flex-wrap gap-2">
                    {tags.map((t) => (
                        <span key={t} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                            {t}
                        </span>
                    ))}
                </div>

                {nextDate && (
                    <div className="mt-3 text-sm text-gray-600">直近の開催日: {nextDate}</div>
                )}

                {event.venue_description && (
                    <p className="mt-3 text-sm text-gray-800 whitespace-pre-wrap">{event.venue_description}</p>
                )}

                {googleMapsUrl && (
                    <a
                        href={googleMapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        title="Google Map を開く"
                    >
                        <MapPin className="h-4 w-4" />
                        Google Map
                        <ExternalLink className="h-4 w-4" />
                    </a>
                )}
            </div>
        </aside>
    );
}
