import { useCallback, useEffect, useMemo, useState } from "react";
import api from "@/api/client";

async function fetchMapEvents() {
    // Django では末尾スラッシュが付くことが多いので両方を試す
    try {
        const res = await api.get("/api/events/map/");
        return Array.isArray(res.data) ? res.data : [];
    } catch (e) {
        if (e?.response?.status !== 404) throw e;
        const res = await api.get("/api/events/map");
        return Array.isArray(res.data) ? res.data : [];
    }
}

function normalizeTags(tags) {
    if (!tags) return [];
    if (Array.isArray(tags)) {
        return tags
            .map((t) => {
                if (typeof t === "string") return t;
                if (t && typeof t === "object") return t.name || t.title || t.label || "";
                return "";
            })
            .filter(Boolean);
    }
    return [];
}

export default function useEventMapPage() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [selectedEvent, setSelectedEvent] = useState(null);
    const [overlayOpen, setOverlayOpen] = useState(false);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await fetchMapEvents();
                if (cancelled) return;

                const normalized = data
                    .map((e) => ({
                        ...e,
                        latitude: Number(e.latitude),
                        longitude: Number(e.longitude),
                        tags: normalizeTags(e.tags),
                    }))
                    .filter((e) => Number.isFinite(e.latitude) && Number.isFinite(e.longitude));

                setEvents(normalized);
            } catch (e) {
                if (cancelled) return;
                const msg = e?.response?.data?.detail || "マップ用イベント一覧の取得に失敗しました。";
                setError(msg);
                setEvents([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    const selectEvent = useCallback((event) => {
        setSelectedEvent(event);
        setOverlayOpen(true);
    }, []);

    const closeOverlay = useCallback(() => {
        setOverlayOpen(false);
        setSelectedEvent(null);
    }, []);

    const hasEvents = useMemo(() => events.length > 0, [events.length]);

    return {
        events,
        hasEvents,
        loading,
        error,
        selectedEvent,
        overlayOpen,
        selectEvent,
        closeOverlay,
    };
}
