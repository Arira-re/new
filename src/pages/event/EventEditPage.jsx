import React, { useState, useRef, lazy, Suspense } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import Seo from "@/ui/Seo";
import EventVenueMapAccordion from "@/event/components/map/EventVenueMapAccordion";
import { useVenueMapFeature } from "@/event/hooks/useVenueMapFeature";
import { useEventEditInitialLoad } from "@/event/hooks/edit/useEventEditInitialLoad";
import { useEventEditSubmit } from "@/event/hooks/edit/useEventEditSubmit";
import { useEventMainImageUpload } from "@/event/hooks/useEventMainImageUpload";
import EventOccurrencesSummaryBox from "@/event/components/edit/EventOccurrencesSummaryBox";
import MainImageAndPublishSection from "@/event/components/edit/MainImageAndPublishSection";
import { buildEventUpdatePayload } from "@/event/utils/eventEditPayload";

const EventBodyEditor = lazy(() => import("@/event/components/edit/EventBodyEditor"));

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
    const {
        fileInputRef,
        imageUploading,
        imageErr,
        triggerFileSelect,
        handleSelectFile,
    } = useEventMainImageUpload({ id, setMainImage });

    const editorRef = useRef(null);

    useEventEditInitialLoad({
        id,
        navigate,
        location,
        initialNavStateRef,
        venueMap,
        setLoading,
        setInitialLoadError,
        setTitle,
        setBodyMarkdown,
        setIsPublished,
        setRecurrenceKind,
        setMainImage,
        setTagInput,
        setOccurrencesSummary,
    });

    const buildPayload = (finalMarkdown) =>
        buildEventUpdatePayload({
            title,
            finalMarkdown,
            isPublished,
            tagInput,
            venueMapPayloadFields: venueMap.payloadFields,
        });

    const { submitting, err, handleSubmit } = useEventEditSubmit({
        id,
        navigate,
        buildPayload,
        bodyMarkdown,
    });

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

                    <Suspense
                        fallback={
                            <div className="rounded-md border border-gray-200 bg-white p-3 text-sm text-gray-600">
                                loading editor...
                            </div>
                        }
                    >
                        <EventBodyEditor
                            editorRef={editorRef}
                            markdown={bodyMarkdown}
                            onChange={setBodyMarkdown}
                            eventId={id}
                        />
                    </Suspense>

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