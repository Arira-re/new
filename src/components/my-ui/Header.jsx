import { useState, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/auth/useAuth";
import { useHeaderSearchContext } from "@/contexts/headerSearch/HeaderSearchContext";
import MobileSearchOverlay from "@/event/components/MobileSearchOverlay";

import HeaderPc from "./HeaderPc";
import HeaderMobile from "./HeaderMobile";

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

export default function Header() {
    const { user, isAuthenticated, isCorporate, isAdmin, logout } = useAuth();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { mobileSearchEnabled } = useHeaderSearchContext();

    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const profileRef = useRef(null);

    const [mobileOpen, setMobileOpen] = useState(false);

    const [searchText, setSearchText] = useState(() => {
        return buildSearchTextFromUrlParams(searchParams);
    });

    const mobileSearchTriggerLabel = (searchText || "").trim() || "検索";

    // URLクエリが変わったら入力値を同期（戻る/進む、直リンク対応）
    useEffect(() => {
        const nextSearchText = buildSearchTextFromUrlParams(searchParams);
        if (nextSearchText !== searchText) setSearchText(nextSearchText);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);

    // 検索ボタン押下時のみ、/events へ遷移してページ更新（負荷対策）
    const executeSearch = () => {
        const text = (searchText || "").trim();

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
        const target = query ? `/events?${query}` : "/events";
        window.location.assign(target);
    };

    useEffect(() => {
        function handleClick(e) {
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setProfileMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    useEffect(() => {
        function onKey(e) {
            if (e.key === "Escape") {
                setProfileMenuOpen(false);
                setMobileOpen(false);
            }
        }
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, []);

    const handleLogout = () => {
        setProfileMenuOpen(false);
        logout();
    };

    const handleGotoCreateEvent = () => {
        setProfileMenuOpen(false);
        navigate("/events/new");
    };

    return (
        <header className="w-full bg-gray-900 text-white">
            <HeaderPc
                user={user}
                isAuthenticated={isAuthenticated}
                isCorporate={isCorporate}
                isAdmin={isAdmin}
                profileMenuOpen={profileMenuOpen}
                setProfileMenuOpen={setProfileMenuOpen}
                handleGotoCreateEvent={handleGotoCreateEvent}
                handleLogout={handleLogout}
                profileRef={profileRef}
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
                searchText={searchText}
                setSearchText={setSearchText}
                onSearch={executeSearch}
                iconError={null}
            />

            {mobileSearchEnabled ? (
                <div className="px-2 sm:px-4">
                    <MobileSearchOverlay
                        value={searchText}
                        onChange={setSearchText}
                        onSubmit={executeSearch}
                        triggerLabel={mobileSearchTriggerLabel}
                    />
                </div>
            ) : null}

            <HeaderMobile
                user={user}
                isAuthenticated={isAuthenticated}
                isCorporate={isCorporate}
                isAdmin={isAdmin}
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
                handleGotoCreateEvent={handleGotoCreateEvent}
                handleLogout={handleLogout}
                iconError={null}
            />
        </header>
    );
}