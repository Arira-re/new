import React from "react";

export default function EventOccurrencesSummaryBox({ recurrenceKind, occurrencesSummary }) {
    return (
        <div className="mb-6 rounded-md border border-gray-200 bg-white p-4 text-sm text-gray-700">
            <div className="mb-2">
                <span className="font-semibold">開催パターン: </span>
                <span>{recurrenceKind || "不明"}</span>
            </div>

            {occurrencesSummary.length > 0 && (
                <div>
                    <p className="font-semibold mb-1">開催日程（編集不可）</p>
                    <div className="space-y-1 max-h-40 overflow-auto text-xs text-gray-600">
                        {occurrencesSummary.map((occ) => {
                            const start = new Date(occ.start_at).toLocaleString("ja-JP", {
                                timeZone: "Asia/Tokyo",
                            });
                            const end = new Date(occ.end_at).toLocaleString("ja-JP", {
                                timeZone: "Asia/Tokyo",
                            });
                            return (
                                <div key={occ.id}>
                                    {start} 〜 {end}
                                    {occ.is_canceled && (
                                        <span className="ml-1 text-red-500">(キャンセル)</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
