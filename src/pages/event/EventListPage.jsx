import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../../api/client";
import Seo from "../../components/Seo";
import EventCard from "../../components/event/EventCard";
import EventSearchBar from "../../components/event/EventSearchBar";
import useDebouncedValue from "../../hooks/useDebouncedValue";

const PAGE_SIZE = 18;

function buildSearchTextFromUrlParams(searchParams) {
    const mode = (searchParams.get("mode") || "").toLowerCase();
    if (mode === "tag") {
        const tags = searchParams.getAll("tags").filter(Boolean);
        if (tags.length === 0) return "";
        return tags.map((t) => `#${t}`).join(" ");
    }
    if (mode === "q") {
        return searchParams.get("q") || "";
    }
    return "";
}

function parseTagNamesFromText(text) {
    const raw = (text ?? "").toString();
    const tokens = raw.split(/[\s,]+/).filter(Boolean);
    const tagNames = [];

    for (const token of tokens) {
        if (!token.startsWith("#")) continue;
        const name = token.replace(/^#+/, "").trim();
        if (!name) continue;
        if (tagNames.includes(name)) continue;
        tagNames.push(name);
    }

    return tagNames;
}

function buildEventListApiQuery({ sort, page, archived, mode, q, tags }) {
    const params = new URLSearchParams();
    if (sort) params.set("sort", sort);
    if (page) params.set("page", String(page));
    params.set("archived", archived ? "true" : "false");

    if (mode === "tag") {
        params.set("mode", "tag");
        for (const tag of tags || []) {
            params.append("tags", tag);
        }
    } else if (mode === "q") {
        params.set("mode", "q");
        if (q) params.set("q", q);
    }

    return params.toString();
}

export default function EventListPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [events, setEvents] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(() => {
        const p = parseInt(searchParams.get("page") || "1", 10);
        return Number.isNaN(p) || p < 1 ? 1 : p;
    });
    const [sort, setSort] = useState(() => {
        const s = searchParams.get("sort") || "latest";
        return ["latest", "popular", "pickup"].includes(s) ? s : "latest";
    });
    const [archived, setArchived] = useState(() => {
        const v = (searchParams.get("archived") || "").toLowerCase();
        return v === "true";
    });
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);

    const [searchText, setSearchText] = useState(() => buildSearchTextFromUrlParams(searchParams));
    const debouncedSearchText = useDebouncedValue(searchText, 400);

    const modeParam = (searchParams.get("mode") || "").toLowerCase();
    const tagsParam = searchParams.getAll("tags").filter(Boolean);
    const qParam = searchParams.get("q") || "";
    const tagsKey = tagsParam.join("\u0001");

    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

    const fetchEvents = async (nextPage = page, nextSort = sort, nextArchived = archived) => {
        setLoading(true);
        setErr(null);
        try {
            const query = buildEventListApiQuery({
                sort: nextSort,
                page: nextPage,
                archived: nextArchived,
                mode: modeParam,
                q: qParam,
                tags: tagsParam,
            });

            const { data } = await api.get(`/api/events/?${query}`);
            setEvents(data.results || []);
            setTotalCount(data.count ?? 0);
        } catch (e) {
            const msg =
                e?.response?.data?.detail ||
                "イベント一覧の取得に失敗しました。";
            setErr(msg);
        } finally {
            setLoading(false);
        }
    };

    // sort / page / archived が変わったら API 取得
    useEffect(() => {
        fetchEvents(page, sort, archived);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, sort, archived, modeParam, qParam, tagsKey]);

    // URLクエリが変わったら state を同期（戻る/進む、直リンク対応）
    useEffect(() => {
        const p = parseInt(searchParams.get("page") || "1", 10);
        const nextPage = Number.isNaN(p) || p < 1 ? 1 : p;
        if (nextPage !== page) setPage(nextPage);

        const s = searchParams.get("sort") || "latest";
        const nextSort = ["latest", "popular", "pickup"].includes(s) ? s : "latest";
        if (nextSort !== sort) setSort(nextSort);

        const v = (searchParams.get("archived") || "").toLowerCase();
        const nextArchived = v === "true";
        if (nextArchived !== archived) setArchived(nextArchived);

        const nextSearchText = buildSearchTextFromUrlParams(searchParams);
        if (nextSearchText !== searchText) setSearchText(nextSearchText);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);

    // 入力（debounce）→ URL（mode/tags/q）へ反映
    useEffect(() => {
        const text = (debouncedSearchText || "").trim();

        const nextMode = text.includes("#") ? "tag" : "q";
        const nextTags = nextMode === "tag" ? parseTagNamesFromText(text) : [];
        const nextQ = nextMode === "q" ? text : "";

        const params = new URLSearchParams(window.location.search);

        // search params を一旦クリア
        params.delete("mode");
        params.delete("q");
        params.delete("tags");

        if (nextMode === "tag" && nextTags.length > 0) {
            params.set("mode", "tag");
            nextTags.forEach((t) => params.append("tags", t));
        } else if (nextMode === "q" && nextQ) {
            params.set("mode", "q");
            params.set("q", nextQ);
        }

        // 検索が変わったら 1ページ目に戻す
        if (page !== 1) {
            setPage(1);
            params.delete("page");
        }

        const query = params.toString();
        navigate(query ? `/events?${query}` : "/events", { replace: true });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedSearchText]);

    // URL クエリと state を合わせる
    useEffect(() => {
        // 既存クエリをベースにし、ここで管理するキーだけ上書きする
        const params = new URLSearchParams(window.location.search);
        if (sort !== "latest") params.set("sort", sort);
        else params.delete("sort");
        if (page !== 1) params.set("page", String(page));
        else params.delete("page");
        if (archived) params.set("archived", "true"); // archived=false は省略でOK
        else params.delete("archived");

        const query = params.toString();
        navigate(query ? `/events?${query}` : "/events", { replace: true });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, sort, archived]);

    const handleChangeSort = (nextSort) => {
        setSort(nextSort);
        setPage(1); // ソート変更時は1ページ目に戻す
    };

    const handleToggleArchived = (nextArchived) => {
        setArchived(nextArchived);
        setPage(1);
    };

    const handlePrev = () => {
        setPage((p) => Math.max(1, p - 1));
    };

    const handleNext = () => {
        setPage((p) => Math.min(totalPages, p + 1));
    };

    return (
        <>
            <Seo
                title="イベント一覧"
                description="公開されているイベントを新着順・人気順・ピックアップで表示します。"
            />

            <div className="max-w-7xl mx-auto py-6">
                <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1>イベント一覧</h1>
                        <p className="text-sm text-gray-600">
                            公開中のイベントを表示しています（最大 {PAGE_SIZE} 件/ページ）。
                        </p>
                    </div>

                    <div className="w-full md:max-w-md">
                        <EventSearchBar value={searchText} onChange={setSearchText} />
                    </div>

                    {/* ソート切り替え */}
                    <div className="flex w-full flex-col gap-2 md:w-auto items-end">
                        <div className="inline-flex rounded-md border border-gray-300 bg-white p-1 text-sm">
                            {[
                                { value: "latest", label: "新着順" },
                                { value: "popular", label: "人気順" },
                                { value: "pickup", label: "ランダム" },
                            ].map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => handleChangeSort(opt.value)}
                                    className={
                                        "px-3 py-1 rounded-md " +
                                        (sort === opt.value
                                            ? "bg-indigo-600 text-white"
                                            : "text-gray-700 hover:bg-gray-100")
                                    }
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                        <div className="inline-flex rounded-md border border-gray-300 bg-white p-1 text-sm">
                            <button
                                type="button"
                                onClick={() => handleToggleArchived(false)}
                                className={
                                    "px-3 py-1 rounded-md " +
                                    (!archived
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-700 hover:bg-gray-100")
                                }
                            >
                                開催中・開催予定
                            </button>
                            <button
                                type="button"
                                onClick={() => handleToggleArchived(true)}
                                className={
                                    "px-3 py-1 rounded-md " +
                                    (archived
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-700 hover:bg-gray-100")
                                }
                            >
                                アーカイブのみ
                            </button>
                        </div>
                    </div>
                </header>

                {/* 本体 */}
                {loading ? (
                    <p>読み込み中...</p>
                ) : err ? (
                    <p className="text-red-600">{err}</p>
                ) : events.length === 0 ? (
                    <p className="text-gray-600">表示できるイベントがありません。</p>
                ) : (
                    <>
                        {/* グリッド：PC 4列 / スマホ 2列 */}
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
                            {events.map((event) => (
                                <EventCard key={event.id} event={event} />
                            ))}
                        </div>

                        {/* ページネーション */}
                        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
                            <button
                                type="button"
                                onClick={handlePrev}
                                disabled={page <= 1}
                                className="rounded-md border border-gray-300 px-3 py-1 disabled:opacity-40 hover:bg-gray-50"
                            >
                                前のページ
                            </button>
                            <span className="text-gray-700">
                                {page} / {totalPages}
                            </span>
                            <button
                                type="button"
                                onClick={handleNext}
                                disabled={page >= totalPages}
                                className="rounded-md border border-gray-300 px-3 py-1 disabled:opacity-40 hover:bg-gray-50"
                            >
                                次のページ
                            </button>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}