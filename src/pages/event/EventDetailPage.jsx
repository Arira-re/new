import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import api from "../../api/client";
import Seo from "../../components/Seo";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { useAuth } from "../../contexts/useAuth";
import EventCommentsPanel from "../../components/event/EventCommentsPanel";
import { isCommentOpenByOccurrences } from "../../utils/comments";

export default function EventDetailPage() {
    const { id } = useParams();
    const { user, isAuthenticated } = useAuth();
    const [eventData, setEventData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [csvErr, setCsvErr] = useState(null);
    const [settingsSaving, setSettingsSaving] = useState(false);
    const [settingsErr, setSettingsErr] = useState(null);

    // モバイルオーバーレイ制御
    const [mobileOpen, setMobileOpen] = useState(false);

    // 2xl以上専用: 右側にオーバーレイでコメントを出す
    const [is2xl, setIs2xl] = useState(false);
    // 2xl上での表示/非表示フラグ（非表示のときは右下のボタンで再表示）
    const [desktopOverlayOpen, setDesktopOverlayOpen] = useState(false);

    useEffect(() => {
        // ブレークポイント監視 (Tailwind の 2xl = 1536px)
        if (typeof window === "undefined" || !window.matchMedia) return;
        const mq = window.matchMedia("(min-width:1536px)");
        const handler = (e) => setIs2xl(e.matches);
        setIs2xl(mq.matches);
        if (mq.addEventListener) mq.addEventListener("change", handler);
        else mq.addListener(handler);
        return () => {
            if (mq.removeEventListener) mq.removeEventListener("change", handler);
            else mq.removeListener(handler);
        };
    }, []);

    useEffect(() => {
        (async () => {
            setLoading(true);
            setErr(null);
            try {
                const { data } = await api.get(`/api/events/${id}/`);
                setEventData(data);
            } catch (e) {
                const msg =
                    e?.response?.status === 404
                        ? "イベントが見つかりませんでした。"
                        : "イベントの取得に失敗しました。";
                setErr(msg);
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    // isCommentOpen の判定（occurrences が来てから）
    const occurrences = eventData?.occurrences;
    const isCommentOpen = isCommentOpenByOccurrences(occurrences);

    // desktopOverlayOpen の初期／変更挙動:
    // - コメントが開放されていればデフォルトで表示（ただし初回読み込み時のみ自動で開く）
    // - コメントが閉じられたら自動で非表示にする
    useEffect(() => {
        if (!isCommentOpen) {
            setDesktopOverlayOpen(false);
            return;
        }
        // コメント開放時、2xlにいるときは自動で開く（ただし既にユーザーが閉じている場合は尊重する）
        // 初期は true にする
        setDesktopOverlayOpen((prev) => (prev ? prev : true));
    }, [isCommentOpen]);

    if (loading) {
        return <p>読み込み中...</p>;
    }

    if (err) {
        return <p className="text-red-600">{err}</p>;
    }

    if (!eventData) {
        return <p>イベント情報がありません。</p>;
    }

    const {
        title,
        body_markdown,
        main_image,
        organizer,
        organizer_username,
        recurrence_kind,
        tags,
        updated_at,
        public_at,
        is_archived,
        can_download_comments,
        download_window_from,
        download_window_until,
        has_past_comments,
        show_past_comments,
    } = eventData;

    const createdDate = public_at
        ? new Date(public_at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })
        : "";
    const updatedDate = updated_at
        ? new Date(updated_at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })
        : "";

    // 投稿日と更新日が異なるかどうか
    const isUpdated =
        public_at &&
        updated_at &&
        new Date(public_at).getTime() !== new Date(updated_at).getTime();

    // 開催中は「主催者向け操作（DL/設定）」を無効にする
    const isOwner =
        isAuthenticated && organizer && Number(user?.id) === Number(organizer);
    const isOwnerActionsDisabled = isOwner && isCommentOpen;

    const handleDownloadComments = async () => {
        setCsvErr(null);
        // UI側でも開催中はブロック
        if (isOwnerActionsDisabled) {
            setCsvErr("開催中はコメントをダウンロードできません。終了後にお試しください。");
            return;
        }
        try {
            const res = await api.get(`/api/events/${id}/comments/export/`, {
                responseType: "blob",
            });
            const blob = new Blob([res.data], { type: "text/csv;charset=utf-8" });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `event_${id}_comments.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (e) {
            const msg =
                e?.response?.data?.detail ||
                "コメントデータのダウンロードに失敗しました。";
            setCsvErr(Array.isArray(msg) ? msg.join(" / ") : msg);
        }
    };

    const handleToggleShowPast = async () => {
        if (!isOwner || !eventData) return;
        const next = !show_past_comments;
        setSettingsErr(null);
        setSettingsSaving(true);
        try {
            const { data } = await api.patch(
                `/api/events/${id}/comments/settings/`,
                { show_past_comments: next }
            );
            // サーバーから返ってきた最新の EventDetail をそのまま反映
            setEventData(data);
        } catch (e) {
            const msg =
                e?.response?.data?.detail ||
                "コメント表示設定の更新に失敗しました。";
            setSettingsErr(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setSettingsSaving(false);
        }
    };
    // レイアウト: 2xl 以上では右側はオーバーレイ（fixed）で表示する。
    // md 〜 xl は従来どおり2カラム（コメントがあるときのみ右カラムを表示）
    const gridClass = `mt-6 grid grid-cols-1 gap-6 ${isCommentOpen && !is2xl ? 'md:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]' : 'md:grid-cols-1'}`;

    return (
        <>
            <Seo
                title={title}
                description={body_markdown?.slice(0, 120) || "イベント詳細"}
            />

            <article className="max-w-5xl mx-auto py-6 relative">
                <header className="mb-6">
                    <h1>{title}</h1>

                    {is_archived && (
                        <p className="mt-1 inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                            アーカイブ済み（開催終了）
                        </p>
                    )}

                    <div className="mt-2 text-sm text-gray-600">
                        <span>主催: {organizer_username}</span>
                        <span className="mx-2">/</span>
                        <span>パターン: {recurrence_kind}</span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2">
                        {tags?.map((tag) => (
                            <span
                                key={tag.id}
                                className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                            >
                                {tag.name}
                            </span>
                        ))}
                    </div>

                    {/* 投稿日・更新日 */}
                    <div className="mt-2 text-xs text-gray-500">
                        {createdDate && <span>投稿日: {createdDate}</span>}
                        {isUpdated && updatedDate && (
                            <span className="ml-2">更新日: {updatedDate}</span>
                        )}
                    </div>

                    {main_image && (
                        <div className="mt-4">
                            <img
                                src={main_image}
                                alt={title}
                                className="aspect-video object-cover rounded-md border border-gray-200"
                            />
                        </div>
                    )}

                    {main_image && (
                        <div className="mt-4">
                            <img
                                src={main_image}
                                alt={title}
                                className="aspect-video object-cover rounded-md border border-gray-200"
                            />
                        </div>
                    )}

                    {/* 主催者用: コメントDLコントロール（DL可能期間内のみボタン表示） */}
                    {isOwner && (
                        <div className="mt-4 space-y-2 text-xs text-gray-800">
                            {/* 過去コメント表示トグル（過去コメントが存在する場合のみ有効） */}
                            {has_past_comments && (
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-gray-700">
                                        過去開催分のコメント
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleToggleShowPast}
                                        disabled={settingsSaving || isOwnerActionsDisabled}
                                        className={
                                            "inline-flex items-center rounded-md border px-3 py-1 text-xs font-medium " +
                                            (settingsSaving || isOwnerActionsDisabled
                                                ? "border-gray-200 bg-gray-100 text-gray-400"
                                                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50")
                                        }
                                        title={isOwnerActionsDisabled ? "開催中は変更できません" : ""}
                                    >
                                        {settingsSaving
                                            ? "更新中..."
                                            : show_past_comments
                                                ? "表示中にする（過去含む）"
                                                : "非表示にする（現在以降のみ）"}
                                    </button>
                                </div>
                            )}

                            {settingsErr && (
                                <p className="mt-2 text-xs text-red-600 whitespace-pre-line">
                                    {settingsErr}
                                </p>
                            )}

                            {/* DLボタン: ★表示自体は can_download_comments のまま、開催中は disabled */}
                            {can_download_comments && (
                                <div className="mt-3">
                                    <button
                                        type="button"
                                        onClick={handleDownloadComments}
                                        disabled={isOwnerActionsDisabled}
                                        className={
                                            "inline-flex items-center rounded-md px-3 py-2 text-xs font-semibold " +
                                            (isOwnerActionsDisabled
                                                ? "bg-gray-200 text-gray-500"
                                                : "bg-indigo-600 text-white hover:bg-indigo-500")
                                        }
                                        title={isOwnerActionsDisabled ? "開催中はダウンロードできません" : ""}
                                    >
                                        コメントをCSVでダウンロード
                                    </button>

                                    {csvErr && (
                                        <p className="mt-2 text-xs text-red-600 whitespace-pre-line">
                                            {csvErr}
                                        </p>
                                    )}

                                    {(download_window_from || download_window_until) && (
                                        <p className="mt-2 text-[11px] text-gray-500">
                                            ダウンロード可能期間:{" "}
                                            {download_window_from &&
                                                new Date(download_window_from).toLocaleString("ja-JP", {
                                                    timeZone: "Asia/Tokyo",
                                                })}
                                            {download_window_until ? (
                                                <>
                                                    {" ～ "}
                                                    {new Date(download_window_until).toLocaleString(
                                                        "ja-JP",
                                                        { timeZone: "Asia/Tokyo" }
                                                    )}
                                                </>
                                            ) : (
                                                " 以降（最終回・無期限）"
                                            )}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </header>

                {/* レイアウト：md〜xl は従来の2カラム、2xl以上は左カラム幅いっぱいにし右にオーバーレイを浮かせる */}
                <div className={gridClass}>
                    {/* 左カラム（本文・開催予定） - コメントがないときはここが横幅いっぱいになる */}
                    <div className="space-y-6">
                        {occurrences && occurrences.length > 0 && (
                            <section className="mb-2">
                                <h2>開催予定</h2>
                                <div className="mt-2 space-y-2 text-sm text-gray-800">
                                    {occurrences.map((occ) => {
                                        const start = new Date(occ.start_at).toLocaleString("ja-JP", {
                                            timeZone: "Asia/Tokyo",
                                        });
                                        const end = new Date(occ.end_at).toLocaleString("ja-JP", {
                                            timeZone: "Asia/Tokyo",
                                        });
                                        return (
                                            <div
                                                key={occ.id}
                                                className="rounded-md border border-gray-200 bg-white px-3 py-2"
                                            >
                                                <div>{start} 〜 {end}</div>
                                                {occ.is_canceled && (
                                                    <div className="mt-1 text-xs text-red-600">
                                                        この回はキャンセルされています
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        )}

                        <section className="prose max-w-none">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                rehypePlugins={[rehypeRaw, rehypeSanitize]}
                            >
                                {body_markdown}
                            </ReactMarkdown>
                        </section>
                    </div>

                    {/* 右カラム: md〜xl では側欄として常時表示（開催期間内のみ） */}
                    {isCommentOpen && !is2xl && (
                        <div className="hidden md:block h-[640px]">
                            <EventCommentsPanel eventId={Number(id)} />
                        </div>
                    )}
                </div>

                {/* 2xl以上: 画面右にオーバーレイパネルを表示 */}
                {isCommentOpen && is2xl && desktopOverlayOpen && (
                    <div className="hidden 2xl:block fixed right-8 top-20 h-[90vh] w-[380px] z-40">
                        <div className="relative h-full">
                            {/* 左上の閉じるボタン（ユーザー指定） */}
                            <button
                                type="button"
                                onClick={() => setDesktopOverlayOpen(false)}
                                aria-label="コメントを閉じる"
                                className="px-1.5 absolute -left-7 top-1 inline-flex items-center justify-center rounded-full bg-white/90 border border-gray-200 text-sm text-gray-700 hover:bg-white shadow"
                            >
                                x
                            </button>

                            {/* パネル本体 */}
                            <div className="h-full ">
                                <EventCommentsPanel eventId={Number(id)} />
                            </div>
                        </div>
                    </div>
                )}

                {/* 2xl以上で非表示にしたときは画面右下に再表示用ボタンを出す */}
                {isCommentOpen && is2xl && !desktopOverlayOpen && (
                    <button
                        type="button"
                        onClick={() => setDesktopOverlayOpen(true)}
                        className="hidden 2xl:flex fixed right-8 bottom-8 z-50 items-center justify-center rounded-full bg-indigo-600 p-3 shadow-lg text-white"
                        aria-label="コメントを表示"
                    >
                        コメント
                    </button>
                )}

                {/* モバイル：固定ボタン（右下） + オーバーレイ */}
                {isCommentOpen && (
                    <>
                        {/* 固定ボタン（モバイル専用） */}
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="md:hidden fixed right-4 bottom-5 z-50 inline-flex items-center justify-center rounded-full bg-indigo-600 p-3 shadow-lg text-white"
                            aria-label="コメントを表示"
                        >
                            コメント
                        </button>

                        {/* オーバーレイ */}
                        {mobileOpen && (
                            <div className="md:hidden fixed inset-0 z-50 flex flex-col items-center justify-start">
                                {/* 半透明の背景 */}
                                <div
                                    className="absolute inset-0 bg-black/40"
                                    onClick={() => setMobileOpen(false)}
                                />

                                {/* パネル（中央寄せ + 左右均等の余白） */}
                                <div className="relative w-full max-w-xl mt-16 flex justify-center">
                                    <EventCommentsPanel
                                        eventId={Number(id)}
                                        isOverlay={true}
                                        onClose={() => setMobileOpen(false)}
                                    />
                                </div>
                            </div>
                        )}
                    </>
                )}
            </article>
        </>
    );
}