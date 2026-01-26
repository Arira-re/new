import React, { useEffect, useState } from "react";
import api from "@/api/client";
import Seo from "@/ui/Seo";
import BookmarkRow from "@/event/components/bookmark/BookmarkRow";

export default function BookmarkPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);

    const load = async () => {
        setLoading(true);
        setErr(null);
        try {
            const { data } = await api.get("/api/events/bookmarks/");
            setItems(Array.isArray(data) ? data : []);
        } catch (e) {
            const msg =
                e?.response?.data?.detail || "ブックマークの取得に失敗しました。";
            setErr(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const handleRemoved = (eventId) => {
        setItems((prev) =>
            prev.filter((x) => Number(x?.event?.id) !== Number(eventId))
        );
    };

    return (
        <>
            <Seo title="ブックマーク" />

            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6">
                <div className="mb-4">
                    <h1>ブックマーク</h1>
                    <p className="text-sm text-gray-600">
                        あなたが保存したイベントを表示します。
                    </p>
                </div>

                {loading ? (
                    <p>読み込み中...</p>
                ) : err ? (
                    <p className="text-sm text-red-600 whitespace-pre-line">{err}</p>
                ) : items.length === 0 ? (
                    <p className="text-sm text-gray-600">ブックマークはまだありません。</p>
                ) : (
                    <div className="space-y-3">
                        {items.map((bm) => (
                            <BookmarkRow
                                key={bm.id}
                                item={bm}
                                onRemoved={handleRemoved}
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}