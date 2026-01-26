import React from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
    useMapEvents,
} from "react-leaflet";
import * as L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Leaflet のデフォルトアイコンは Vite 環境で壊れやすいので明示指定
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

/**
 * Map クリック時に lat/lng を親へ返すハンドラ
 */
function MapClickHandler({ onSelect }) {
    useMapEvents({
        click(e) {
            const { lat, lng } = e.latlng;
            onSelect(lat, lng);
        },
    });
    return null;
}

/**
 * Leaflet マップ上で開催位置をプレビューし、
 * ・地図クリック
 * ・ピンドラッグ
 * の両方で位置を微調整できるコンポーネント
 */
export default function VenueMapPreview({
    latitude,
    longitude,
    onChangeLatLng,
}) {
    const lat = Number(latitude);
    const lng = Number(longitude);

    // 初期値が壊れている場合は表示しない
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

    return (
        <div className="rounded-md border border-gray-200 bg-white overflow-hidden h-96">
            <MapContainer
                center={[lat, lng]}
                zoom={16}
                className="h-full w-full"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* ピン（ドラッグで微調整） */}
                <Marker
                    position={[lat, lng]}
                    draggable
                    eventHandlers={{
                        dragend: (e) => {
                            const ll = e.target.getLatLng();
                            onChangeLatLng(ll.lat, ll.lng);
                        },
                    }}
                />

                {/* 地図クリックでピン移動 */}
                <MapClickHandler
                    onSelect={(lat, lng) => {
                        onChangeLatLng(lat, lng);
                    }}
                />
            </MapContainer>
        </div>
    );
}
