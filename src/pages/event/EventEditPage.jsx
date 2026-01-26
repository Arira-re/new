import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import api from "@/api/client";
import Seo from "@/ui/Seo";
import EventVenueMapAccordion from "@/event/components/map/EventVenueMapAccordion";
import { useVenueMapFeature } from "@/event/hooks/useVenueMapFeature";
import EventOccurrencesSummaryBox from "@/event/components/edit/EventOccurrencesSummaryBox";
import MainImageAndPublishSection from "@/event/components/edit/MainImageAndPublishSection";
import EventBodyEditor from "@/event/components/edit/EventBodyEditor";
import { uploadEventMainImage } from "@/event/hooks/eventEditImages";
import { buildEventUpdatePayload } from "@/event/hooks/eventEditPayload";

export default function EventEditPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const initialNavStateRef = useRef(location?.state);

    const [loading, setLoading] = useState(true);
    const [initialLoadError, setInitialLoadError] = useState(null);

    const [title, setTitle] = useState("");
    const [bodyMarkdown, setBodyMarkdown] = useState("");
    const [tagInput, setTagInput] = useState("");
    const [isPublished, setIsPublished] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [err, setErr] = useState(null);

    const venueMap = useVenueMapFeature({
        eventId: id,
    });

    const [recurrenceKind, setRecurrenceKind] = useState("");
    const [occurrencesSummary, setOccurrencesSummary] = useState([]);
    // 過去イベント判定
    const now = new Date();
    const hasFutureOccurrence = (occurrencesSummary || []).some((occ) => {
        if (occ.is_canceled) return false;
        if (!occ.end_at) return false;
        return new Date(occ.end_at) >= now;
    });
    const isPastEvent = occurrencesSummary.length > 0 && !hasFutureOccurrence;


    // メイン画像関連
    const [mainImage, setMainImage] = useState(null); // プレビュー用 URL
    const [imageUploading, setImageUploading] = useState(false);
    const [imageErr, setImageErr] = useState(null);
    const fileInputRef = useRef(null);

    const editorRef = useRef(null);

    useEffect(() => {
        (async () => {
            setLoading(true);
            setInitialLoadError(null);
            try {
                const { data } = await api.get(`/api/events/${id}/edit/`);
                setTitle(data.title || "");
                setBodyMarkdown(data.body_markdown || "");
                setIsPublished(!!data.is_published);
                setRecurrenceKind(data.recurrence_kind || "");
                setMainImage(data.main_image || null);
                venueMap.hydrateFromApi(data);
                const names = (data.tags || []).map((t) => t.name).filter(Boolean);
                const navState = initialNavStateRef.current;
                const isFromCreate = !!navState?.fromCreate;
                const createdRecurrenceKind = navState?.createdRecurrenceKind;
                if (
                    isFromCreate &&
                    createdRecurrenceKind === "simple_weekly" &&
                    (data.recurrence_kind || "") === "simple_weekly" &&
                    !names.includes("定期開催")
                ) {
                    names.push("定期開催");
                }
                setTagInput(names.join(", "));

                // Create→Edit の state は初回表示で消費してクリアする（戻る操作などで再付与されないように）
                if (isFromCreate) {
                    navigate(`${location.pathname}${location.search}${location.hash}`, {
                        replace: true,
                        state: null,
                    });
                }
                const occs = (data.occurrences || []).map((occ) => ({
                    id: occ.id,
                    start_at: occ.start_at,
                    end_at: occ.end_at,
                    is_canceled: occ.is_canceled,
                }));
                setOccurrencesSummary(occs);
            } catch (e) {
                const status = e?.response?.status;
                if (status === 404) {
                    setInitialLoadError("イベントが見つかりませんでした。");
                } else if (status === 403) {
                    setInitialLoadError("このイベントはアーカイブ済みのため編集できません。");
                } else {
                    setInitialLoadError("イベント情報の取得に失敗しました。");
                }
            } finally {
                setLoading(false);
            }
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const buildPayload = (finalMarkdown) =>
        buildEventUpdatePayload({
            title,
            finalMarkdown,
            isPublished,
            tagInput,
            venueMapPayloadFields: venueMap.payloadFields,
        });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr(null);
        setSubmitting(true);
        try {
            const payload = buildPayload(bodyMarkdown);
            await api.patch(`/api/events/${id}/`, payload);
            navigate(`/events/${id}`, { replace: true });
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
                const msg = e?.response?.data?.detail || "イベントの更新に失敗しました";
                setErr(Array.isArray(msg) ? msg.join(" / ") : msg);
            }
        } finally {
            setSubmitting(false);
        }
    };
    // ===== メイン画像アップロード =====

    const triggerFileSelect = () => {
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
            fileInputRef.current.click();
        }
    };

    const handleSelectFile = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setImageErr(null);

        // 簡易バリデーション（バックエンド validators と合わせる）
        const maxBytes = 15 * 1024 * 1024;
        if (file.size > maxBytes) {
            setImageErr("ファイルサイズが大きすぎます（最大 15MB）。");
            return;
        }
        if (!/\.(jpe?g|png)$/i.test(file.name)) {
            setImageErr("拡張子が不正です（jpg / jpeg / png）。");
            return;
        }

        setImageUploading(true);
        try {
            const fd = new FormData();
            fd.append("main_image", file);

            const imageUrl = await uploadEventMainImage(id, file);
            setMainImage(imageUrl);
        } catch (e) {
            const detail = e?.response?.data?.detail;
            if (Array.isArray(detail)) {
                setImageErr(detail.join(" / "));
            } else {
                setImageErr(detail || "画像アップロードに失敗しました");
            }
        } finally {
            setImageUploading(false);
        }
    };

    if (loading) return <p className="text-sm text-gray-600">読み込み中...</p>;
    if (initialLoadError) return <p className="text-red-600">{initialLoadError}</p>;

    return (
        <>
            <Seo
                title="イベント編集"
                description="既存イベントの本文や公開設定を更新します。"
            />
            <div className="max-w-5xl mx-auto py-6">
                <h1 className="text-2xl font-semibold mb-4">イベント編集</h1>

                {/* 開催パターン・日程（従来のボックス表示） */}
                <EventOccurrencesSummaryBox
                    recurrenceKind={recurrenceKind}
                    occurrencesSummary={occurrencesSummary}
                />

                <form onSubmit={handleSubmit} className="mt-4 space-y-6">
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
                            placeholder="イベントタイトル"
                        />
                    </div>

                    {/* タグ */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            タグ
                        </label>
                        <input
                            type="text"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            placeholder="例: 勉強会, オンライン"
                            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            カンマ区切りで複数タグを入力できます。
                        </p>
                    </div>

                    {/* マップ機能（任意） */}
                    <div>
                        <EventVenueMapAccordion
                            mapAccordionValue={venueMap.mapAccordionValue}
                            setMapAccordionValue={venueMap.setMapAccordionValue}
                            mapEnabled={venueMap.mapEnabled}
                            onToggleMapEnabled={venueMap.handleToggleMapEnabled}
                            venuePostalCode={venueMap.venuePostalCode}
                            onChangePostalCode={venueMap.handlePostalCodeChange}
                            venueAddress={venueMap.venueAddress}
                            onGeocode={venueMap.geocode}
                            geocodeSubmitting={venueMap.geocodeSubmitting}
                            geocodeError={venueMap.geocodeError}
                            latitude={venueMap.latitude}
                            onChangeLatitude={venueMap.setLatitude}
                            longitude={venueMap.longitude}
                            onChangeLongitude={venueMap.setLongitude}
                            onChangeLatLng={(lat, lng) => {
                                venueMap.setLatitude(String(lat));
                                venueMap.setLongitude(String(lng));
                            }}
                            venueDescription={venueMap.venueDescription}
                            onChangeVenueDescription={venueMap.setVenueDescription}
                        />
                    </div>

                    {/* メイン画像 & 公開設定 */}
                    <MainImageAndPublishSection
                        isPastEvent={isPastEvent}
                        mainImage={mainImage}
                        title={title}
                        fileInputRef={fileInputRef}
                        onSelectFile={handleSelectFile}
                        imageUploading={imageUploading}
                        onTriggerFileSelect={triggerFileSelect}
                        imageErr={imageErr}
                        isPublished={isPublished}
                        onChangeIsPublished={setIsPublished}
                    />

                    <EventBodyEditor
                        editorRef={editorRef}
                        markdown={bodyMarkdown}
                        onChange={setBodyMarkdown}
                        eventId={id}
                    />

                    {/* エラー表示 */}
                    {err && (
                        <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm whitespace-pre-line text-red-800">
                            {err}
                        </div>
                    )}

                    {/* ボタン */}
                    <div className="flex justify-between gap-3">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="inline-flex items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            キャンセル
                        </button>
                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={submitting || isPastEvent}
                                className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                            >
                                {submitting ? "保存中..." : "保存する"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}