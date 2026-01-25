import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import VenueMapPreview from "@/components/event/VenueMapPreview";

/**
 * Editページの「マップ機能（任意）」UI。
 * ロジックは hook に寄せ、ここはUIとイベント伝搬を主責務とする。
 */
export default function EventVenueMapAccordion({
    mapAccordionValue,
    setMapAccordionValue,
    mapEnabled,
    onToggleMapEnabled,
    venuePostalCode,
    onChangePostalCode,
    venueAddress,
    onGeocode,
    geocodeSubmitting,
    geocodeError,
    latitude,
    onChangeLatitude,
    longitude,
    onChangeLongitude,
    onChangeLatLng,
    venueDescription,
    onChangeVenueDescription,
}) {
    return (
        <Accordion
            type="single"
            collapsible
            value={mapAccordionValue}
            onValueChange={setMapAccordionValue}
            className="border border-gray-200 rounded-md px-4"
        >
            <AccordionItem value="map">
                <AccordionTrigger>オプション機能</AccordionTrigger>
                <AccordionContent>
                    <div className="space-y-4 px-1">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={mapEnabled}
                                onChange={(e) => onToggleMapEnabled(e.target.checked)}
                            />
                            <span className="text-sm text-gray-900">マップ機能を有効にする</span>
                        </label>

                        {!mapEnabled ? (
                            <p className="text-xs text-gray-500">
                                有効にすると、項目が表示されます。
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-900 mb-1">
                                    郵便番号{mapEnabled && <span className="text-red-600"> *</span>}
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={venuePostalCode}
                                        onChange={(e) => onChangePostalCode(e.target.value)}
                                        placeholder="例: 1000001"
                                        className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        disabled={!mapEnabled}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-900 mb-1">
                                    住所{mapEnabled && <span className="text-red-600"> *</span>}
                                </label>
                                <div className="rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-800 whitespace-pre-wrap">
                                    {venueAddress ? venueAddress : "（未取得）"}
                                </div>
                                <p className="mt-1 text-xs text-gray-500">
                                    「住所を確認する」を押すと、郵便番号から住所を取得して表示します。
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={onGeocode}
                                    disabled={!mapEnabled || geocodeSubmitting}
                                    className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                                >
                                    {geocodeSubmitting ? "確認中..." : "住所を確認する"}
                                </button>
                            </div>

                            {geocodeError && (
                                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                                    {geocodeError}
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        緯度{mapEnabled && <span className="text-red-600"> *</span>}
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        value={latitude}
                                        onChange={(e) => onChangeLatitude(e.target.value)}
                                        className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        disabled={!mapEnabled}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        経度{mapEnabled && <span className="text-red-600"> *</span>}
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        value={longitude}
                                        onChange={(e) => onChangeLongitude(e.target.value)}
                                        className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        disabled={!mapEnabled}
                                    />
                                </div>
                            </div>

                            {mapEnabled && latitude !== "" && longitude !== "" && (
                                <div>
                                    <p className="text-xs text-gray-500 mb-2">
                                        ピンをドラッグして開催位置を微調整できます。
                                    </p>
                                    <VenueMapPreview
                                        latitude={latitude}
                                        longitude={longitude}
                                        onChangeLatLng={onChangeLatLng}
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-900 mb-1">
                                    紹介文（最大300字）{mapEnabled && <span className="text-red-600"> *</span>}
                                </label>
                                <textarea
                                    value={venueDescription}
                                    onChange={(e) => onChangeVenueDescription(e.target.value)}
                                    maxLength={300}
                                    rows={4}
                                    className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    disabled={!mapEnabled}
                                />
                                <p className="mt-1 text-xs text-gray-500">
                                    {(venueDescription || "").length}/300
                                </p>
                            </div>
                            </div>
                        )}
                    </div>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}
