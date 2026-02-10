import { useEffect, useState } from "react";
import Seo from "@/ui/Seo.jsx";
import HomeEventList from "@/event/components/home/HomeEventList";
import api from "@/api/client";

/* ===== 全ページ取得 ===== */
async function fetchAllEvents() {
    let url = "/api/events/";
    let all = [];

    while (url) {
        const res = await api.get(url);
        all = all.concat(res.data.results || []);
        url = res.data.next; // 次ページ
    }

    return all;
}

export default function Home() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAllEvents()
            .then((data) => {
                // 新着順（作成日 or 公開日があるならそちら）
                const sorted = [...data].sort(
                    (a, b) => new Date(b.created_at) - new Date(a.created_at)
                );
                setEvents(sorted);
            })
            .finally(() => setLoading(false));
    }, []);

    return (
        <>
            <Seo title="ホーム" description="トップページ" />

            {/* 新着イベント（影響出さない） */}
            <HomeEventList
                title="新着イベント"
                events={events}
                loading={loading}
                filter="new"
            />

            {/* すべてのイベント（全件） */}
            <HomeEventList
                title="すべてのイベント"
                events={events}
                loading={loading}
                filter="all"
            />
        </>
    );
}
