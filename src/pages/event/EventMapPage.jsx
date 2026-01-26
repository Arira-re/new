import React, { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import * as L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import useEventMapPage from "@/event/hooks/useEventMapPage";
import EventMapOverlay from "@/event/components/map/EventMapOverlay";

// Leaflet のデフォルトアイコンは Vite 環境で壊れやすいので明示指定
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

const DEFAULT_CENTER = [35.681236, 139.767125]; // 東京駅付近

function FitBounds({ points }) {
    const map = useMap();

    useEffect(() => {
        if (!map) return;
        if (!points || points.length === 0) return;

        const bounds = L.latLngBounds(points.map((p) => L.latLng(p[0], p[1])));
        // 単一点の場合は寄りすぎるので軽くズーム
        if (points.length === 1) {
            map.setView(points[0], 15);
            return;
        }
        map.fitBounds(bounds, { padding: [40, 40] });
    }, [map, points]);

    return null;
}

export default function EventMapPage() {
    const {
        events,
        loading,
        error,
        selectedEvent,
        overlayOpen,
        selectEvent,
        closeOverlay,
    } = useEventMapPage();

    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const mql = window.matchMedia("(max-width: 640px)");
        const onChange = () => setIsMobile(!!mql.matches);
        onChange();
        mql.addEventListener?.("change", onChange);
        return () => mql.removeEventListener?.("change", onChange);
    }, []);

    const points = useMemo(
        () => events.map((e) => [Number(e.latitude), Number(e.longitude)]).filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1])),
        [events]
    );

    const blockMapInteraction = isMobile && overlayOpen;

    return (
        <div className="fixed inset-0 z-1">
            <MapContainer
                center={DEFAULT_CENTER}
                zoom={5}
                className="h-full w-full"
                scrollWheelZoom={!blockMapInteraction}
                dragging={!blockMapInteraction}
                touchZoom={!blockMapInteraction}
                doubleClickZoom={!blockMapInteraction}
                keyboard={!blockMapInteraction}
                attributionControl
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <FitBounds points={points} />

                {events.map((e) => {
                    const lat = Number(e.latitude);
                    const lng = Number(e.longitude);
                    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
                    return (
                        <Marker
                            key={e.id}
                            position={[lat, lng]}
                            eventHandlers={{
                                click: () => {
                                    selectEvent(e);
                                },
                            }}
                        />
                    );
                })}

                {/* ステータス表示（地図上） */}
                {loading && (
                    <div className="absolute left-1/2 top-4 z-1000 -translate-x-1/2 rounded-full bg-white/90 px-4 py-2 text-sm text-gray-700 shadow border border-gray-200">
                        読み込み中…
                    </div>
                )}

                {error && (
                    <div className="absolute left-1/2 top-4 z-1000 -translate-x-1/2 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 shadow border border-red-200">
                        {error}
                    </div>
                )}

                {!loading && !error && events.length === 0 && (
                    <div className="absolute left-1/2 top-4 z-1000 -translate-x-1/2 rounded-md bg-white/90 px-4 py-2 text-sm text-gray-700 shadow border border-gray-200">
                        表示できるイベントがありません。
                    </div>
                )}

                <EventMapOverlay
                    event={selectedEvent}
                    open={overlayOpen}
                    onClose={closeOverlay}
                    isMobile={isMobile}
                />
            </MapContainer>
        </div>
    );
}
