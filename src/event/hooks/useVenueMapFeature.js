import { useCallback, useMemo, useRef, useState } from "react";
import api from "@/api/client";

const POSTAL_CODE_API_BASE_URL = "https://madefor.github.io/postal-code-api/api/v1/";

/**
 * 郵便番号をAPI向けに整形する。
 * - 数字以外（ハイフン等）を除去
 * - 全角数字を半角へ変換
 */
function sanitizePostalCode(code) {
    const sanitized = `${code}`
        .replace(/[^0-9０-９]/g, "")
        .replace(/[０-９]/g, (s) => String.fromCharCode(s.charCodeAt(0) - 65248));
    return [sanitized.slice(0, 3), sanitized.slice(3, 7)];
}

/**
 * 郵便番号から住所を取得する。
 */
async function fetchAddressByPostalCode(postalCode) {
    const [first, second] = sanitizePostalCode(postalCode);
    if (!first || first.length !== 3 || !second || second.length !== 4) {
        throw new Error("郵便番号は7桁で入力してください。");
    }

    const url = `${POSTAL_CODE_API_BASE_URL}${first}/${second}.json`;
    const res = await fetch(url);
    if (!res.ok) {
        throw new Error("郵便番号から住所を取得できませんでした。");
    }
    const json = await res.json();
    const data0 = json?.data?.[0];
    const ja = data0?.ja;
    const parts = [ja?.prefecture, ja?.address1, ja?.address2, ja?.address3, ja?.address4]
        .filter((v) => !!(v || "").trim());
    const merged = parts.join("");
    if (!merged) {
        throw new Error("郵便番号から住所を取得できませんでした。");
    }
    return merged;
}

/**
 * イベント開催マップ機能（Editページ）用の状態/副作用/API呼び出しをまとめたHook。
 * Page にはロジックを置かず、UIは component へ渡す。
 */
export function useVenueMapFeature({ eventId, onErrorMessage }) {
    const [mapAccordionValue, setMapAccordionValue] = useState("");
    const [mapEnabled, setMapEnabled] = useState(false);

    const [venuePostalCode, setVenuePostalCode] = useState("");
    const [venueAddress, setVenueAddress] = useState("");
    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [venueDescription, setVenueDescription] = useState("");

    const [geocodeStatus, setGeocodeStatus] = useState("");
    const [geocodeError, setGeocodeError] = useState("");
    const [geocodeSubmitting, setGeocodeSubmitting] = useState(false);

    const confirmedVenueAddressRef = useRef("");
    const confirmedVenuePostalCodeRef = useRef("");

    const clearConfirmedGeocode = useCallback(() => {
        setLatitude("");
        setLongitude("");
        setGeocodeStatus("pending");
        setGeocodeError("");
    }, []);

    const handlePostalCodeChange = useCallback(
        (value) => {
            setVenuePostalCode(value);
            const addr0 = confirmedVenueAddressRef.current;
            const pc0 = confirmedVenuePostalCodeRef.current;
            if ((addr0 || pc0) && (value || "").trim() !== pc0) {
                clearConfirmedGeocode();
            }
        },
        [clearConfirmedGeocode]
    );

    const handleAddressChange = useCallback(
        (value) => {
            setVenueAddress(value);
            const addr0 = confirmedVenueAddressRef.current;
            const pc0 = confirmedVenuePostalCodeRef.current;
            if ((addr0 || pc0) && (value || "").trim() !== addr0) {
                clearConfirmedGeocode();
            }
        },
        [clearConfirmedGeocode]
    );

    const handleToggleMapEnabled = useCallback((checked) => {
        setMapEnabled(checked);
        if (checked) setMapAccordionValue("map");
    }, []);

    const hydrateFromApi = useCallback((data) => {
        const enabled = !!data.map_enabled;
        setMapEnabled(enabled);
        setMapAccordionValue(enabled ? "map" : "");

        setVenuePostalCode(data.venue_postal_code || "");
        setVenueAddress(data.venue_address || "");
        setLatitude(data.latitude === null || data.latitude === undefined ? "" : String(data.latitude));
        setLongitude(data.longitude === null || data.longitude === undefined ? "" : String(data.longitude));
        setVenueDescription(data.venue_description || "");
        setGeocodeStatus(data.geocode_status || "");
        setGeocodeError(data.geocode_error || "");

        if (
            (data.geocode_status || "") === "success" &&
            data.latitude !== null &&
            data.latitude !== undefined &&
            data.longitude !== null &&
            data.longitude !== undefined
        ) {
            confirmedVenueAddressRef.current = (data.venue_address || "").trim();
            confirmedVenuePostalCodeRef.current = (data.venue_postal_code || "").trim();
        } else {
            confirmedVenueAddressRef.current = "";
            confirmedVenuePostalCodeRef.current = "";
        }
    }, []);

    const validateBeforeSubmit = useCallback(() => {
        if (!mapEnabled) return [];

        const errors = [];
        if (!(venuePostalCode || "").trim()) errors.push("venue_postal_code: 郵便番号は必須です。");
        if (!(venueAddress || "").trim()) errors.push("venue_address: 住所は必須です。");

        const latNum = latitude === "" ? null : Number(latitude);
        const lngNum = longitude === "" ? null : Number(longitude);
        if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
            errors.push("latitude: 緯度・経度（住所確認の成功）が必須です。");
            errors.push("longitude: 緯度・経度（住所確認の成功）が必須です。");
        }

        if (!(venueDescription || "").trim()) errors.push("venue_description: 紹介文は必須です。");
        if ((venueDescription || "").length > 300) errors.push("venue_description: 紹介文は300字以内です。");

        return errors;
    }, [mapEnabled, venuePostalCode, venueAddress, latitude, longitude, venueDescription]);

    const geocode = useCallback(async () => {
        if (!mapEnabled) return;

        onErrorMessage?.(null);

        const pc = (venuePostalCode || "").trim();
        if (!pc) {
            onErrorMessage?.("venue_postal_code: 郵便番号は必須です。");
            return;
        }

        let resolvedAddress;
        try {
            resolvedAddress = await fetchAddressByPostalCode(pc);
        } catch (e) {
            const message = e instanceof Error ? e.message : "郵便番号から住所を取得できませんでした。";
            setGeocodeStatus("failed");
            setGeocodeError(message);
            onErrorMessage?.(message);
            return;
        }

        setVenueAddress(resolvedAddress);

        setGeocodeSubmitting(true);
        try {
            const { data } = await api.post(`/api/events/${eventId}/geocode/`, {
                venue_postal_code: pc,
                venue_address: resolvedAddress,
                force: false,
            });

            setVenuePostalCode(data.venue_postal_code || pc);
            setVenueAddress(data.venue_address || resolvedAddress);
            setLatitude(data.latitude === null || data.latitude === undefined ? "" : String(data.latitude));
            setLongitude(data.longitude === null || data.longitude === undefined ? "" : String(data.longitude));
            setGeocodeStatus(data.geocode_status || "success");
            setGeocodeError(data.geocode_error || "");

            confirmedVenueAddressRef.current = (data.venue_address || resolvedAddress).trim();
            confirmedVenuePostalCodeRef.current = (data.venue_postal_code || pc).trim();
        } catch (e) {
            const d = e?.response?.data;
            const status = d?.geocode_status;
            const gerr = d?.geocode_error;
            if (status) setGeocodeStatus(status);
            if (gerr) setGeocodeError(gerr);

            const detail = d?.detail;
            if (Array.isArray(detail)) {
                onErrorMessage?.(detail.join(" / "));
            } else {
                onErrorMessage?.(detail || "住所確認に失敗しました");
            }
        } finally {
            setGeocodeSubmitting(false);
        }
    }, [eventId, mapEnabled, onErrorMessage, venuePostalCode]);

    const payloadFields = useMemo(() => {
        return {
            map_enabled: mapEnabled,
            venue_postal_code: venuePostalCode,
            venue_address: venueAddress,
            latitude: latitude === "" ? null : Number(latitude),
            longitude: longitude === "" ? null : Number(longitude),
            venue_description: venueDescription,
        };
    }, [mapEnabled, venuePostalCode, venueAddress, latitude, longitude, venueDescription]);

    return {
        mapAccordionValue,
        setMapAccordionValue,
        mapEnabled,
        handleToggleMapEnabled,
        venuePostalCode,
        handlePostalCodeChange,
        venueAddress,
        handleAddressChange,
        geocode,
        geocodeSubmitting,
        geocodeStatus,
        geocodeError,
        latitude,
        setLatitude,
        longitude,
        setLongitude,
        venueDescription,
        setVenueDescription,
        hydrateFromApi,
        validateBeforeSubmit,
        payloadFields,
    };
}
