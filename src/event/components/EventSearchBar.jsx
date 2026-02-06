import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/api/client";
import useDebouncedValue from "@/hooks/useDebouncedValue";

function normalizeQueryText(text) {
    return (text ?? "").toString().trim();
}

function getTagQueryFromInput(inputValue) {
    const text = normalizeQueryText(inputValue);
    const hashIndex = text.lastIndexOf("#");
    if (hashIndex < 0) return null;

    const afterHash = text.slice(hashIndex + 1);
    // 区切り（スペース/カンマ）まで
    const token = afterHash.split(/[\s,]+/)[0] ?? "";
    return token.trim();
}

export default function EventSearchBar({
    value,
    onChange,
    debounceMs = 400,
    autoFocus = false,
    onSubmit,
}) {
    const navigate = useNavigate();

    const rootRef = useRef(null);
    const inputRef = useRef(null);

    const [isOpen, setIsOpen] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const [allTags, setAllTags] = useState([]);
    const [tagsLoading, setTagsLoading] = useState(false);

    const [userSuggestions, setUserSuggestions] = useState([]);
    const [usersLoading, setUsersLoading] = useState(false);

    const inputValue = value ?? "";
    const debouncedInputValue = useDebouncedValue(inputValue, debounceMs);

    const isTagMode = inputValue.includes("#");
    const tagQuery = useMemo(() => getTagQueryFromInput(inputValue), [inputValue]);
    const debouncedUserQuery = useMemo(() => {
        if (isTagMode) return "";
        return normalizeQueryText(debouncedInputValue);
    }, [debouncedInputValue, isTagMode]);

    const filteredTags = useMemo(() => {
        if (!isTagMode) return [];

        const q = (tagQuery ?? "").toLowerCase();
        if (!q) return allTags;
        return allTags.filter((t) => (t.name || "").toLowerCase().includes(q));
    }, [allTags, isTagMode, tagQuery]);

    useEffect(() => {
        // フォーカス中のみ候補表示
        if (!isFocused) {
            setIsOpen(false);
            return;
        }

        if (!normalizeQueryText(inputValue)) {
            setIsOpen(false);
            return;
        }

        if (filteredTags.length > 0 || userSuggestions.length > 0 || tagsLoading || usersLoading) {
            setIsOpen(true);
        }
    }, [filteredTags.length, inputValue, isFocused, tagsLoading, userSuggestions.length, usersLoading]);

    useEffect(() => {
        // 外側クリックで閉じる
        const handlePointerDown = (e) => {
            const el = rootRef.current;
            if (!el) return;
            if (el.contains(e.target)) return;
            setIsOpen(false);
        };

        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, []);

    useEffect(() => {
        // Escapeで閉じる
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setIsOpen(false);
                inputRef.current?.blur?.();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, []);

    useEffect(() => {
        // タグ候補は1回だけ取得（公開イベントに紐づくタグのみ）
        let cancelled = false;

        const loadTags = async () => {
            setTagsLoading(true);
            try {
                const { data } = await api.get("/api/events/tags/");
                if (cancelled) return;
                setAllTags(Array.isArray(data) ? data : []);
            } catch {
                if (cancelled) return;
                setAllTags([]);
            } finally {
                if (!cancelled) setTagsLoading(false);
            }
        };

        loadTags();

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        // ユーザー候補（通常検索モードのみ）
        let cancelled = false;

        const loadUsers = async () => {
            if (!debouncedUserQuery) {
                setUserSuggestions([]);
                return;
            }

            setUsersLoading(true);
            try {
                const { data } = await api.get("/api/auth/public/users/suggest/", {
                    params: { q: debouncedUserQuery },
                });
                if (cancelled) return;
                setUserSuggestions(Array.isArray(data) ? data : []);
            } catch {
                if (cancelled) return;
                setUserSuggestions([]);
            } finally {
                if (!cancelled) setUsersLoading(false);
            }
        };

        loadUsers();

        return () => {
            cancelled = true;
        };
    }, [debouncedUserQuery]);

    const handleFocus = () => {
        setIsFocused(true);
        if (!normalizeQueryText(inputValue)) return;
        setIsOpen(true);
    };

    const handleBlur = () => {
        setIsFocused(false);
        setIsOpen(false);
    };

    const handleSelectTag = (tagName) => {
        setIsOpen(false);
        navigate(`/events?mode=tag&tags=${encodeURIComponent(tagName)}`);
    };

    const handleSelectUser = (userId) => {
        setIsOpen(false);
        navigate(`/users/${userId}`);
    };

    const handleKeyDown = (e) => {
        if (e.key !== "Enter") return;
        // IME変換中のEnterは無視
        if (e.nativeEvent?.isComposing) return;
        if (typeof onSubmit !== "function") return;
        e.preventDefault();
        setIsOpen(false);
        onSubmit(inputValue);
    };

    return (
        <div ref={rootRef} className="relative w-full">
            <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => onChange?.(e.target.value)}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                autoFocus={autoFocus}
                placeholder="キーワードやユーザー名で検索"
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            />

            {isOpen ? (
                <div className="absolute left-0 right-0 z-50 mt-2 max-h-[60vh] overflow-hidden rounded-md border border-gray-200 bg-white">
                    {/* タグ候補（タグモードのみ） */}
                    {isTagMode ? (
                        <div className="p-2">
                            <div className="mb-1 text-xs text-gray-600">タグ</div>
                            {tagsLoading ? (
                                <div className="px-2 py-2 text-sm text-gray-600">読み込み中...</div>
                            ) : filteredTags.length === 0 ? (
                                <div className="px-2 py-2 text-sm text-gray-600">候補がありません</div>
                            ) : (
                                <div className="max-h-60 overflow-auto">
                                    {filteredTags.map((t) => (
                                        <button
                                            key={t.name}
                                            type="button"
                                            onMouseDown={(e) => e.preventDefault()}
                                            onClick={() => handleSelectTag(t.name)}
                                            className="flex w-full min-w-0 items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-gray-50"
                                        >
                                            <span className="truncate">#{t.name}</span>
                                            <span className="shrink-0 text-xs text-gray-500">{t.count}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : null}

                    {/* ユーザー候補（通常モードのみ） */}
                    {!isTagMode ? (
                        <div className="p-2">
                            <div className="mb-1 text-xs text-gray-600">ユーザー</div>
                            {usersLoading ? (
                                <div className="px-2 py-2 text-sm text-gray-600">読み込み中...</div>
                            ) : userSuggestions.length === 0 ? (
                                <div className="px-2 py-2 text-sm text-gray-600">候補がありません</div>
                            ) : (
                                <div className="max-h-60 overflow-auto">
                                    {userSuggestions.map((u) => (
                                        <button
                                            key={u.id}
                                            type="button"
                                            onMouseDown={(e) => e.preventDefault()}
                                            onClick={() => handleSelectUser(u.id)}
                                            className="flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-gray-50"
                                        >
                                            {u.profile_image ? (
                                                <img
                                                    src={u.profile_image}
                                                    alt=""
                                                    className="h-6 w-6 rounded-full object-cover"
                                                    loading="lazy"
                                                    decoding="async"
                                                />
                                            ) : (
                                                <div className="h-6 w-6 rounded-full bg-gray-200" />
                                            )}
                                            <span className="truncate">{u.username}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}
