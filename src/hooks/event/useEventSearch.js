import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

function buildSearchTextFromUrlParams(searchParams) {
    const mode = (searchParams.get("mode") || "").toLowerCase();
    if (mode === "tag") {
        const tags = searchParams.getAll("tags").filter(Boolean);
        if (tags.length === 0) return "";
        return tags.map((t) => `#${t}`).join(" ");
    }
    if (mode === "q") {
        return searchParams.get("q") || "";
    }
    return "";
}

function parseTagNamesFromText(text) {
    const raw = (text ?? "").toString();
    const tokens = raw.split(/[\s,]+/).filter(Boolean);
    const tagNames = [];

    for (const token of tokens) {
        if (!token.startsWith("#")) continue;
        const name = token.replace(/^#+/, "").trim();
        if (!name) continue;
        if (tagNames.includes(name)) continue;
        tagNames.push(name);
    }

    return tagNames;
}

/**
 * イベント検索（mode=q / mode=tag）を URL クエリと同期して扱う Hook。
 * - mode/q/tags の抽出
 * - 検索入力文字列の同期
 * - 検索実行（/events?.... へ遷移）
 */
export default function useEventSearch({ basePath = "/events", hardReload = true } = {}) {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const modeParam = useMemo(() => (searchParams.get("mode") || "").toLowerCase(), [searchParams]);
    const tagsParam = useMemo(() => searchParams.getAll("tags").filter(Boolean), [searchParams]);
    const qParam = useMemo(() => searchParams.get("q") || "", [searchParams]);
    const tagsKey = useMemo(() => tagsParam.join("\u0001"), [tagsParam]);

    const [mobileSearchText, setMobileSearchText] = useState(() => buildSearchTextFromUrlParams(searchParams));

    // URLクエリが変わったら検索入力を同期（戻る/進む、直リンク対応）
    useEffect(() => {
        const nextMobileSearchText = buildSearchTextFromUrlParams(searchParams);
        setMobileSearchText((prev) => (prev === nextMobileSearchText ? prev : nextMobileSearchText));
    }, [searchParams]);

    const executeMobileSearch = useCallback(() => {
        const text = (mobileSearchText || "").trim();
        const params = new URLSearchParams(window.location.search);
        params.delete("mode");
        params.delete("q");
        params.delete("tags");
        params.delete("page");

        if (text) {
            const nextMode = text.includes("#") ? "tag" : "q";
            const nextTags = nextMode === "tag" ? parseTagNamesFromText(text) : [];
            const nextQ = nextMode === "q" ? text : "";

            if (nextMode === "tag" && nextTags.length > 0) {
                params.set("mode", "tag");
                nextTags.forEach((t) => params.append("tags", t));
            } else if (nextMode === "q" && nextQ) {
                params.set("mode", "q");
                params.set("q", nextQ);
            }
        }

        const query = params.toString();
        const target = query ? `${basePath}?${query}` : basePath;

        if (hardReload) window.location.assign(target);
        else navigate(target);
    }, [mobileSearchText, basePath, hardReload, navigate]);

    return {
        searchParams,
        modeParam,
        tagsParam,
        qParam,
        tagsKey,
        mobileSearchText,
        setMobileSearchText,
        executeMobileSearch,
    };
}
