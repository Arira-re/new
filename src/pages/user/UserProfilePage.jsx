import React, { useEffect, useState, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../../api/client";
import { useAuth } from "@/contexts/auth/useAuth";
import Seo from "../../components/Seo";
import EventCard from "../../components/event/EventCard";
import {
    Accordion,
    AccordionItem,
    AccordionTrigger,
    AccordionContent,
} from "@/components/ui/accordion";

/**
 * ユーザープロフィールページ
 * - /users/:id
 * - 本人: アイコン変更・名前変更ボタン・（企業なら）会社概要編集 + 自分のイベント一覧
 * - 他人: 公開プロフィール + 公開イベント一覧
 */
export default function UserProfilePage() {
    const { id } = useParams();
    const userId = Number(id);
    const navigate = useNavigate();
    const { user: authUser, isAuthenticated, accountType, updateUser } = useAuth();

    const [profile, setProfile] = useState(null);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);

    const isOwner = isAuthenticated && authUser?.id === userId;
    const isCorporateOwner = isOwner && (accountType === "corporate" || accountType === "admin");

    useEffect(() => {
        if (!userId) return;
        (async () => {
            setLoading(true);
            setErr(null);
            try {
                // 公開プロフィール
                const { data: profileData } = await api.get(`/api/auth/public/users/${userId}/`);

                // イベント一覧: 自分なら /api/events/me/、他人なら /api/events/by-user/:id/
                let eventsData = [];
                if (isOwner) {
                    const { data } = await api.get("/api/events/me/");
                    eventsData = data;
                } else {
                    const { data } = await api.get(`/api/events/by-user/${userId}/`);
                    eventsData = data;
                }

                setProfile(profileData);
                setEvents(Array.isArray(eventsData) ? eventsData : []);
            } catch (e) {
                const msg =
                    e?.response?.status === 404
                        ? "ユーザーが見つかりませんでした。"
                        : (e?.response?.data?.detail || "プロフィールの取得に失敗しました。");
                setErr(msg);
            } finally {
                setLoading(false);
            }
        })();
    }, [userId, isOwner]);

    if (loading) return <p>読み込み中...</p>;
    if (err) return <p className="text-red-600">{err}</p>;
    if (!profile) return <p>プロフィール情報がありません。</p>;

    const { username, profile_image, company_description } = profile;
    const title = isOwner ? "マイプロフィール" : `${username} のプロフィール`;

    return (
        <>
            <Seo
                title={title}
                description={
                    company_description ||
                    `${username} さんのプロフィールページです。`
                }
            />
            <div className="max-w-5xl mx-auto py-6 space-y-8">
                {/* ヘッダー */}
                <ProfileHeader
                    profile={profile}
                    isOwner={isOwner}
                    isCorporateOwner={isCorporateOwner}
                    authUser={authUser}
                    updateUser={updateUser}
                />

                {/* 企業概要（表示 + 編集） */}
                {(company_description || isCorporateOwner) && (
                    <section className="rounded-lg border border-gray-200 bg-white p-4 space-y-2">
                        <h2 className="text-lg font-semibold">企業概要</h2>
                        {company_description ? (
                            <p className="whitespace-pre-wrap text-sm text-gray-800 m-0">
                                {company_description}
                            </p>
                        ) : (
                            <p className="text-sm text-gray-400 m-0">
                                企業概要はまだ登録されていません。
                            </p>
                        )}

                        {isCorporateOwner && (
                            <div className="mt-2">
                                <CompanyDescriptionEditor
                                    initialValue={company_description || ""}
                                    onSaved={(newValue) => {
                                        setProfile((prev) => ({
                                            ...prev,
                                            company_description: newValue,
                                        }));
                                    }}
                                />
                            </div>
                        )}
                    </section>
                )}

                {/* 投稿イベント一覧 */}
                <section>
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-lg font-semibold m-0">投稿イベント</h2>
                        {isCorporateOwner && (
                            <button
                                type="button"
                                onClick={() => navigate("/events/new")}
                                className="text-sm text-indigo-600 hover:text-indigo-500"
                            >
                                新しいイベントを作成
                            </button>
                        )}
                    </div>

                    {events.length === 0 ? (
                        <p className="text-sm text-gray-500 m-0">
                            公開中のイベントはまだありません。
                        </p>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                            {events.map((ev) => (
                                <EventCard
                                    key={ev.id}
                                    event={ev}
                                    variant={isOwner ? "profile" : "default"}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

/**
 * プロフィールヘッダー:
 * - 左: アイコン（ホバーで「画像を変更」表示、クリックでアップロード）
 * - 右: 名前 + 「名前を変更」ボタン
 */
function ProfileHeader({ profile, isOwner, isCorporateOwner, authUser, updateUser }) {
    const { username, profile_image } = profile;
    const [editingName, setEditingName] = useState(false);
    const [nameInput, setNameInput] = useState(username || "");
    const [nameSaving, setNameSaving] = useState(false);
    const [nameErr, setNameErr] = useState(null);

    // アイコン
    const [iconUploading, setIconUploading] = useState(false);
    const [iconErr, setIconErr] = useState(null);
    const fileInputRef = useRef(null);

    const handleOpenIconPicker = () => {
        if (!isOwner) return;
        setIconErr(null);
        if (fileInputRef.current) fileInputRef.current.click();
    };

    const handleIconFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIconErr(null);
        setIconUploading(true);
        try {
            const fd = new FormData();
            fd.append("icon_image", file);
            const { data } = await api.post("/api/auth/me/icon/", fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            if (data.icon_url) {
                updateUser({ profile_image: data.icon_url });
            }
        } catch (err) {
            const msg = err?.response?.data?.detail || "アイコン画像のアップロードに失敗しました。";
            setIconErr(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setIconUploading(false);
            e.target.value = "";
        }
    };

    const handleSaveName = async () => {
        if (!isOwner) return;
        const newName = nameInput.trim();
        if (!newName || newName === username) {
            setEditingName(false);
            setNameErr(null);
            setNameInput(username || "");
            return;
        }

        setNameSaving(true);
        setNameErr(null);
        try {
            const { data } = await api.patch("/api/auth/me/", {
                username: newName,
            });
            if (data?.user?.username) {
                updateUser({ username: data.user.username });
            }
            setEditingName(false);
        } catch (e) {
            const d = e?.response?.data;
            const msg = Array.isArray(d?.detail) ? d.detail.join(" / ") : (d?.detail || "名前の更新に失敗しました");
            setNameErr(msg);
        } finally {
            setNameSaving(false);
        }
    };

    return (
        <header className="flex flex-col md:flex-row md:items-center gap-6">
            {/* 隠しファイル入力 */}
            {isOwner && (
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleIconFileChange}
                />
            )}

            {/* アイコン + ホバーオーバーレイ */}
            <div className="relative w-24 h-24 rounded-full overflow-hidden border border-gray-300 bg-gray-100 group cursor-pointer">
                <div
                    className="w-full h-full flex items-center justify-center"
                    onClick={handleOpenIconPicker}
                >
                    {profile_image ? (
                        <img
                            src={profile_image}
                            alt={username}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <span className="text-2xl font-semibold text-gray-500">
                            {username?.[0]?.toUpperCase() || "?"}
                        </span>
                    )}
                </div>
                {isOwner && (
                    <div
                        className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                        onClick={handleOpenIconPicker}
                    >
                        <span className="text-xs text-white font-medium">
                            画像を変更
                        </span>
                    </div>
                )}
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                    {editingName ? (
                        <>
                            <input
                                type="text"
                                value={nameInput}
                                onChange={(e) => setNameInput(e.target.value)}
                                className="rounded-md border border-gray-300 px-3 py-1 text-base"
                            />
                            <button
                                type="button"
                                onClick={handleSaveName}
                                disabled={nameSaving}
                                className="rounded-md bg-indigo-600 px-3 py-1 text-sm text-white disabled:opacity-50"
                            >
                                {nameSaving ? "保存中..." : "保存"}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingName(false);
                                    setNameErr(null);
                                    setNameInput(username || "");
                                }}
                                className="rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-50"
                            >
                                キャンセル
                            </button>
                        </>
                    ) : (
                        <>
                            <h1 className="text-2xl font-bold m-0">{username}</h1>
                            {isOwner && (
                                <button
                                    type="button"
                                    onClick={() => setEditingName(true)}
                                    className="ml-auto rounded-md border border-gray-300 px-3 py-1 text-xs text-gray-700 hover:bg-gray-50"
                                >
                                    名前を変更
                                </button>
                            )}
                        </>
                    )}
                </div>
                {isOwner && (
                    <p className="text-xs text-gray-500 mt-1">
                        これはあなたのプロフィールです。
                    </p>
                )}
                {iconErr && (
                    <p className="mt-1 text-xs text-red-600 whitespace-pre-line">
                        {iconErr}
                    </p>
                )}
                {nameErr && (
                    <p className="mt-1 text-xs text-red-600 whitespace-pre-line">
                        {nameErr}
                    </p>
                )}
                {iconUploading && (
                    <p className="mt-1 text-xs text-gray-500">
                        アイコンをアップロード中...
                    </p>
                )}
            </div>
        </header>
    );
}

/**
 * 企業ユーザー用の会社概要編集
 * - PATCH /api/auth/me/ に company_description を送る
 */
function CompanyDescriptionEditor({ initialValue, onSaved }) {
    const { updateUser } = useAuth();
    const [value, setValue] = useState(initialValue);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState(null);
    const [err, setErr] = useState(null);

    const handleSave = async () => {
        setSaving(true);
        setMsg(null);
        setErr(null);
        try {
            const { data } = await api.patch("/api/auth/me/", {
                company_description: value,
            });
            if (data?.user?.company_description !== undefined) {
                updateUser({ company_description: data.user.company_description });
                // プレビュー更新
                onSaved?.(data.user.company_description);
            }
            setMsg("保存しました。");
        } catch (e) {
            const d = e?.response?.data;
            const m =
                Array.isArray(d?.detail)
                    ? d.detail.join(" / ")
                    : d?.detail || "保存に失敗しました";
            setErr(m);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Accordion
            type="single"
            collapsible
            className="w-full"
        >
            <AccordionItem value="company-description">
                <AccordionTrigger className="text-sm font-medium">
                    編集する
                </AccordionTrigger>

                <AccordionContent>
                    <div>
                        <textarea
                            name="company_description"
                            rows={4}
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="例: ○○のイベントを主催しています。サービス内容や活動内容を簡潔に記載してください。"
                        />

                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={saving}
                                className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                            >
                                {saving ? "保存中..." : "保存"}
                            </button>
                            {msg && (
                                <p className="m-0 text-xs text-green-700">
                                    {msg}
                                </p>
                            )}
                            {err && (
                                <p className="m-0 text-xs text-red-600">
                                    {err}
                                </p>
                            )}
                        </div>

                        <p className="m-0 text-[11px] text-gray-400">
                            最大 2000 文字まで入力できます。誹謗中傷や不適切な表現はご遠慮ください。
                        </p>
                    </div>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}