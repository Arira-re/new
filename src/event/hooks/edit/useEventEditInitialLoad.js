import { useEffect } from "react";
import api from "@/api/client";

export function useEventEditInitialLoad({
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
    setOccurrencesSummary
}) {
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
}
