import EventCard from "@/event/components/EventCard";

const ITEMS_PER_COLUMN = 12;

export default function HomeEventList({
    title,
    events = [],
    loading = false,
    filter,
}) {
    if (loading) {
        return (
            <section className="mb-12">
                <h3 className="mb-4 text-lg font-semibold">{title}</h3>
                <p className="text-sm text-gray-500">読み込み中...</p>
            </section>
        );
    }

    if (!events.length) return null;

    // ===== すべてのイベント用：12件ずつ分割 =====
    const columns =
        filter === "all"
            ? chunk(events, ITEMS_PER_COLUMN)
            : [];

    return (
        <section className="mb-12">
            <h3 className="mb-4 text-lg font-semibold">{title}</h3>

            {filter === "all" ? (
                <div className="space-y-6">
                    {columns.map((colEvents, idx) => (
                        <HorizontalColumn
                            key={idx}
                            events={colEvents}
                        />
                    ))}
                </div>
            ) : (
                <HorizontalColumn events={events.slice(0, 6)} />
            )}
        </section>
    );
}

/* ===== 1列（横スクロール） ===== */
function HorizontalColumn({ events }) {
    return (
        <div className="overflow-x-auto scrollbar-hide">
            <div className="flex gap-4 px-1">
                {events.map((event) => (
                    <div
                        key={event.id}
                        className="w-[260px] shrink-0"
                    >
                        <EventCard event={event} />
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ===== 配列を12件ずつ分割 ===== */
function chunk(array, size) {
    const result = [];
    for (let i = 0; i < array.length; i += size) {
        result.push(array.slice(i, i + size));
    }
    return result;
}
