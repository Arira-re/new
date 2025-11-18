import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import api from "../../api/client";
import Seo from "../../components/Seo";

const weekdayOptions = [
    { value: "MO", label: "月" },
    { value: "TU", label: "火" },
    { value: "WE", label: "水" },
    { value: "TH", label: "木" },
    { value: "FR", label: "金" },
    { value: "SA", label: "土" },
    { value: "SU", label: "日" },
];

const weekOfMonthOptions = [
    { value: 1, label: "第1" },
    { value: 2, label: "第2" },
    { value: 3, label: "第3" },
    { value: 4, label: "第4" },
    { value: 5, label: "第5" },
];

export default function EventCreatePage() {
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [bodyMarkdown, setBodyMarkdown] = useState("");
    const [recurrenceKind, setRecurrenceKind] = useState("single");
    const [tagInput, setTagInput] = useState("");
    const [isPublished, setIsPublished] = useState(false);

    // single 用
    const [singleStart, setSingleStart] = useState("");
    const [singleEnd, setSingleEnd] = useState("");

    // multi_dates 用（簡易に「行を追加」していく）
    const [multiDates, setMultiDates] = useState([
        { start: "", end: "" },
    ]);

    // simple_weekly 用
    const [patternType, setPatternType] = useState("weekly");
    const [weekdayList, setWeekdayList] = useState(["SA", "SU"]);
    const [startTime, setStartTime] = useState("12:00");
    const [endTime, setEndTime] = useState("20:00");
    const [weekOfMonthList, setWeekOfMonthList] = useState([2]); // monthly_by_week 用
    const [endDate, setEndDate] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [err, setErr] = useState(null);

    const handleToggleWeekday = (value) => {
        setWeekdayList((prev) =>
            prev.includes(value)
                ? prev.filter((v) => v !== value)
                : [...prev, value]
        );
    };

    const handleToggleWeekOfMonth = (num) => {
        setWeekOfMonthList((prev) =>
            prev.includes(num)
                ? prev.filter((v) => v !== num)
                : [...prev, num]
        );
    };

    const handleMultiDateChange = (index, key, value) => {
        setMultiDates((prev) =>
            prev.map((row, i) => (i === index ? { ...row, [key]: value } : row))
        );
    };

    const handleAddMultiDateRow = () => {
        setMultiDates((prev) => [...prev, { start: "", end: "" }]);
    };

    const handleRemoveMultiDateRow = (index) => {
        setMultiDates((prev) => prev.filter((_, i) => i !== index));
    };

    const buildPayload = () => {
        const tagList = tagInput
            .split(",")
            .map((name) => name.trim())
            .filter(Boolean);

        const base = {
            title,
            body_markdown: bodyMarkdown,
            recurrence_kind: recurrenceKind,
            tags: tagList,
            is_published: isPublished,
        };

        if (recurrenceKind === "single") {
            return {
                ...base,
                single_start_at: singleStart || null,
                single_end_at: singleEnd || null,
            };
        }

        if (recurrenceKind === "multi_dates") {
            const occs = multiDates
                .filter((row) => row.start && row.end)
                .map((row) => ({
                    start_at: row.start,
                    end_at: row.end,
                }));
            return {
                ...base,
                occurrences: occs,
            };
        }

        if (recurrenceKind === "simple_weekly") {
            const cfg = {
                pattern_type: patternType,
                weekday_list: weekdayList,
                start_time: startTime,
                end_time: endTime,
                end_date: endDate,
            };
            if (patternType === "monthly_by_week") {
                cfg.week_of_month_list = weekOfMonthList;
            }
            return {
                ...base,
                simple_recurrence: cfg,
            };
        }

        return base;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr(null);
        setSubmitting(true);

        try {
            const payload = buildPayload();
            const { data } = await api.post("/api/events/create/", payload);

            // 作成後は詳細ページへ
            navigate(`/events/${data.id}`, { replace: true });
        } catch (e) {
            const d = e?.response?.data;
            if (d && typeof d === "object") {
                const lines = [];
                Object.entries(d).forEach(([field, msgs]) => {
                    const joined = Array.isArray(msgs) ? msgs.join(" / ") : String(msgs);
                    lines.push(`${field}: ${joined}`);
                });
                setErr(lines.join("\n"));
            } else {
                const msg = e?.response?.data?.detail || "イベントの作成に失敗しました";
                setErr(Array.isArray(msg) ? msg.join(" / ") : msg);
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Seo
                title="イベント作成"
                description="イベントを作成します。Markdown 対応の本文と開催パターンを設定できます。"
            />

            <div className="max-w-4xl mx-auto py-6">
                <h1>イベント作成</h1>

                <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                    {/* タイトル */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            タイトル
                        </label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* 開催パターン */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            開催パターン
                        </label>
                        <select
                            value={recurrenceKind}
                            onChange={(e) => setRecurrenceKind(e.target.value)}
                            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="single">単発（single）</option>
                            <option value="multi_dates">複数日（multi_dates）</option>
                            <option value="simple_weekly">繰り返し（simple_weekly）</option>
                        </select>
                    </div>

                    {/* パターンごとの入力 */}
                    {recurrenceKind === "single" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-900 mb-1">
                                    開始日時
                                </label>
                                <input
                                    type="datetime-local"
                                    value={singleStart}
                                    onChange={(e) => setSingleStart(e.target.value)}
                                    className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-900 mb-1">
                                    終了日時
                                </label>
                                <input
                                    type="datetime-local"
                                    value={singleEnd}
                                    onChange={(e) => setSingleEnd(e.target.value)}
                                    className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>
                    )}

                    {recurrenceKind === "multi_dates" && (
                        <div className="space-y-3">
                            <p className="text-sm text-gray-700">
                                開催日を複数入力できます。最低 1 行は必要です。
                            </p>
                            <div className="space-y-3">
                                {multiDates.map((row, index) => (
                                    <div
                                        key={index}
                                        className="grid grid-cols-1 md:grid-cols-[1fr,1fr,auto] gap-2 items-end"
                                    >
                                        <div>
                                            <label className="block text-xs font-medium text-gray-900 mb-1">
                                                開始
                                            </label>
                                            <input
                                                type="datetime-local"
                                                value={row.start}
                                                onChange={(e) =>
                                                    handleMultiDateChange(index, "start", e.target.value)
                                                }
                                                className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-900 mb-1">
                                                終了
                                            </label>
                                            <input
                                                type="datetime-local"
                                                value={row.end}
                                                onChange={(e) =>
                                                    handleMultiDateChange(index, "end", e.target.value)
                                                }
                                                className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            />
                                        </div>
                                        <div className="flex justify-end">
                                            {multiDates.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveMultiDateRow(index)}
                                                    className="mb-1 inline-flex items-center justify-center rounded-md border border-red-300 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                                                >
                                                    削除
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={handleAddMultiDateRow}
                                className="inline-flex items-center justify-center rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-50"
                            >
                                行を追加
                            </button>
                        </div>
                    )}

                    {recurrenceKind === "simple_weekly" && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-900 mb-1">
                                    パターンタイプ
                                </label>
                                <select
                                    value={patternType}
                                    onChange={(e) => setPatternType(e.target.value)}
                                    className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="weekly">毎週（weekly）</option>
                                    <option value="monthly_by_week">毎月◯週目（monthly_by_week）</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-900 mb-1">
                                    曜日
                                </label>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    {weekdayOptions.map((w) => (
                                        <button
                                            key={w.value}
                                            type="button"
                                            onClick={() => handleToggleWeekday(w.value)}
                                            className={
                                                "px-3 py-1 rounded-full text-sm border " +
                                                (weekdayList.includes(w.value)
                                                    ? "bg-indigo-600 text-white border-indigo-600"
                                                    : "bg-white text-gray-800 border-gray-300")
                                            }
                                        >
                                            {w.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {patternType === "monthly_by_week" && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        週番号
                                    </label>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {weekOfMonthOptions.map((opt) => (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                onClick={() => handleToggleWeekOfMonth(opt.value)}
                                                className={
                                                    "px-3 py-1 rounded-full text-sm border " +
                                                    (weekOfMonthList.includes(opt.value)
                                                        ? "bg-indigo-600 text-white border-indigo-600"
                                                        : "bg-white text-gray-800 border-gray-300")
                                                }
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        開始時刻
                                    </label>
                                    <input
                                        type="time"
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        終了時刻
                                    </label>
                                    <input
                                        type="time"
                                        value={endTime}
                                        onChange={(e) => setEndTime(e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-900 mb-1">
                                    繰り返し終了日
                                </label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <p className="mt-1 text-xs text-gray-500">
                                    この日までの開催分（今月＋来月分）が自動生成されます。
                                </p>
                            </div>
                        </div>
                    )}

                    {/* タグ（カンマ区切り） */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            タグ
                        </label>
                        <input
                            type="text"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            placeholder="例: 勉強会, オンライン, 初心者歓迎"
                            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            カンマ区切りで複数のタグを入力できます。
                        </p>
                    </div>

                    {/* 公開フラグ */}
                    <div className="flex items-center gap-2">
                        <input
                            id="is_published"
                            type="checkbox"
                            checked={isPublished}
                            onChange={(e) => setIsPublished(e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <label htmlFor="is_published" className="text-sm text-gray-900">
                            作成と同時に公開する
                        </label>
                    </div>

                    {/* 本文（Markdown 入力 + プレビュー） */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            本文（Markdown対応）
                        </label>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* 編集エリア */}
                            <textarea
                                value={bodyMarkdown}
                                onChange={(e) => setBodyMarkdown(e.target.value)}
                                rows={14}
                                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                placeholder={`# イベント概要
                                    イベントの内容やタイムテーブル、参加方法などを Markdown で記述します。
                                    - 箇条書き
                                    - **強調**
                                    - [リンク](https://example.com)
                                    `}
                            />

                            {/* プレビュー */}
                            <div className="border border-gray-200 rounded-md bg-white p-3 overflow-auto">
                                <p className="text-xs text-gray-500 mb-2">プレビュー</p>
                                <div className="prose max-w-none">
                                    {bodyMarkdown ? (
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {bodyMarkdown}
                                        </ReactMarkdown>
                                    ) : (
                                        <p className="text-gray-400 text-sm">
                                            Markdown のプレビューがここに表示されます。
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* エラー表示 */}
                    {err && (
                        <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm whitespace-pre-line text-red-800">
                            {err}
                        </div>
                    )}

                    {/* 送信ボタン */}
                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="inline-flex items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            キャンセル
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                        >
                            {submitting ? "作成中..." : "イベントを作成する"}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}