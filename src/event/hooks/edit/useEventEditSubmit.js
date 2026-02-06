import { useCallback, useState } from "react";
import api from "@/api/client";

export function useEventEditSubmit({ id, navigate, buildPayload, bodyMarkdown }) {
    const [submitting, setSubmitting] = useState(false);
    const [err, setErr] = useState(null);

    const handleSubmit = useCallback(
        async (e) => {
            e.preventDefault();
            setErr(null);
            setSubmitting(true);
            try {
                const payload = buildPayload(bodyMarkdown);
                await api.patch(`/api/events/${id}/`, payload);
                navigate(`/events/${id}`, { replace: true });
            } catch (error) {
                const d = error?.response?.data;
                if (d && typeof d === "object") {
                    const lines = [];
                    Object.entries(d).forEach(([field, msgs]) => {
                        const joined = Array.isArray(msgs) ? msgs.join(" / ") : String(msgs);
                        lines.push(`${field}: ${joined}`);
                    });
                    setErr(lines.join("\n"));
                } else {
                    const msg = error?.response?.data?.detail || "イベントの更新に失敗しました";
                    setErr(Array.isArray(msg) ? msg.join(" / ") : msg);
                }
            } finally {
                setSubmitting(false);
            }
        },
        [id, navigate, buildPayload, bodyMarkdown]
    );

    return { submitting, err, handleSubmit };
}
