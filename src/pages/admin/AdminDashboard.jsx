import React, { useEffect, useState } from "react";
import api from "../../api/client";
import {
    Accordion,
    AccordionItem,
    AccordionTrigger,
    AccordionContent,
} from "@/components/ui/accordion";
import Seo from "../../components/Seo";

export default function AdminDashboard() {
    // 企業化/解除（既存）
    const [identifier, setIdentifier] = useState("");
    const [identifierType, setIdentifierType] = useState("username");
    const [action, setAction] = useState("add");
    const [memo, setMemo] = useState("");
    const [result, setResult] = useState(null);
    const [err, setErr] = useState(null);
    const [loading, setLoading] = useState(false);

    // 単一メモ（表示・編集）
    const [noteIdType, setNoteIdType] = useState("id");      // 要望に合わせて id / email を主
    const [noteIdentifier, setNoteIdentifier] = useState("");
    const [noteContent, setNoteContent] = useState("");
    const [noteMeta, setNoteMeta] = useState(null);          // user info + note info
    const [noteLoading, setNoteLoading] = useState(false);
    const [noteMsg, setNoteMsg] = useState(null);
    const [noteErr, setNoteErr] = useState(null);

    // 最近のメモ一覧
    const [recentNotes, setRecentNotes] = useState([]);
    const [recentLoading, setRecentLoading] = useState(false);

    const submitCorporate = async (e) => {
        e.preventDefault();
        setErr(null); setResult(null); setLoading(true);
        try {
            const { data } = await api.post("/api/auth/admin/users/corporate/", {
                identifier_type: identifierType,
                identifier,
                action,
                memo: memo || undefined,
            });
            setResult(data);
            setMemo("");
        } catch (e) {
            const msg = e?.response?.data?.detail || "エラーが発生しました";
            setErr(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setLoading(false);
        }
    };

    const loadNote = async () => {
        setNoteErr(null); setNoteMsg(null); setNoteLoading(true);
        setNoteMeta(null); setNoteContent("");
        try {
            const { data } = await api.get("/api/auth/admin/users/notes/", {
                params: { identifier_type: noteIdType, identifier: noteIdentifier },
            });
            setNoteMeta(data.user);
            if (data.note) {
                setNoteContent(data.note.content || "");
            } else {
                setNoteContent("");
            }
        } catch (e) {
            const msg = e?.response?.data?.detail || "取得に失敗しました";
            setNoteErr(msg);
        } finally {
            setNoteLoading(false);
        }
    };

    const saveNote = async () => {
        setNoteErr(null); setNoteMsg(null);
        try {
            const { data } = await api.post("/api/auth/admin/users/notes/", {
                identifier_type: noteIdType,
                identifier: noteIdentifier,
                content: noteContent,
            });
            setNoteMsg(data.detail || "保存しました");
            // 保存後に最近一覧を更新
            fetchRecent();
        } catch (e) {
            const msg = e?.response?.data?.detail || "保存に失敗しました";
            setNoteErr(msg);
        }
    };

    const fetchRecent = async () => {
        setRecentLoading(true);
        try {
            const { data } = await api.get("/api/auth/admin/users/notes/recent/", { params: { limit: 20 } });
            setRecentNotes(data.notes || []);
        } catch {
            setRecentNotes([]);
        } finally {
            setRecentLoading(false);
        }
    };

    useEffect(() => {
        fetchRecent();
    }, []);

    return (
        <div className="container mx-auto max-w-4xl py-8">
            <Seo
                title="管理ダッシュボード"
            />
            <h1>管理ダッシュボード</h1>

            <Accordion type="single" collapsible defaultValue="corporate" className="space-y-4">
                {/* 企業アカウント付与/解除（既存） */}
                <AccordionItem value="corporate" className="border rounded-md">
                    <AccordionTrigger className="px-4 py-3 text-lg font-medium">企業アカウント付与/解除</AccordionTrigger>
                    <AccordionContent className="p-4">
                        <form onSubmit={submitCorporate} className="space-y-4">
                            <div className="flex gap-2">
                                <select value={identifierType} onChange={(e) => setIdentifierType(e.target.value)} className="rounded-md border px-2 py-1">
                                    <option value="username">username</option>
                                    <option value="email">email</option>
                                    <option value="id">id</option>
                                </select>
                                <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} required
                                    placeholder="ユーザーの識別子（username / email / id）"
                                    className="grow rounded-md border px-3 py-1.5" />
                            </div>

                            <div className="flex items-center gap-4">
                                <label className="inline-flex items-center gap-1">
                                    <input type="radio" name="action" value="add" checked={action === "add"} onChange={() => setAction("add")} /> 企業アカウントに追加
                                </label>
                                <label className="inline-flex items-center gap-1">
                                    <input type="radio" name="action" value="remove" checked={action === "remove"} onChange={() => setAction("remove")} /> 企業アカウントを解除
                                </label>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">メモ（任意・監査用）</label>
                                <textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={3}
                                    placeholder="企業化の理由・申請ID・確認事項など"
                                    className="w-full rounded-md border px-3 py-2" />
                            </div>

                            <button type="submit" disabled={loading}
                                className="rounded-md bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
                                {loading ? "処理中..." : "実行"}
                            </button>

                            {err && <p className="text-red-600 mt-2">{err}</p>}
                            {result && (
                                <div className="mt-4 rounded-md border p-3 bg-gray-50">
                                    <div>対象ユーザー: {result.username} (id: {result.id})</div>
                                    <div>現在のグループ: {result.groups?.join(", ") || "(なし)"}</div>
                                    <div>アカウント種別: {result.account_type}</div>
                                    <div className="text-green-700 mt-1">{result.detail}</div>
                                </div>
                            )}
                        </form>
                    </AccordionContent>
                </AccordionItem>

                {/* 単一メモの表示/編集 */}
                <AccordionItem value="note" className="border rounded-md">
                    <AccordionTrigger className="px-4 py-3 text-lg font-medium">ユーザーメモ（表示・編集）</AccordionTrigger>
                    <AccordionContent className="p-4">
                        <div className="flex gap-2 mb-3">
                            <select value={noteIdType} onChange={(e) => setNoteIdType(e.target.value)} className="rounded-md border px-2 py-1">
                                <option value="id">id</option>
                                <option value="email">email</option>
                                <option value="username">username</option>
                            </select>
                            <input value={noteIdentifier} onChange={(e) => setNoteIdentifier(e.target.value)} placeholder="対象の識別子"
                                className="grow rounded-md border px-3 py-1.5" />
                            <button onClick={loadNote} disabled={!noteIdentifier || noteLoading}
                                className="rounded-md bg-gray-800 px-3 py-1.5 text-white disabled:opacity-50">
                                {noteLoading ? "読み込み中..." : "読み込み"}
                            </button>
                        </div>

                        {noteMeta && (
                            <div className="mb-3 text-sm text-gray-700">
                                対象: {noteMeta.username} (id: {noteMeta.id}, {noteMeta.email})
                            </div>
                        )}

                        <textarea value={noteContent} onChange={(e) => setNoteContent(e.target.value)} rows={5}
                            placeholder="メモ内容（空の状態で保存はできません）"
                            className="w-full rounded-md border px-3 py-2" />

                        <div className="mt-3 flex gap-2">
                            <button onClick={saveNote} disabled={!noteIdentifier || !noteContent}
                                className="rounded-md bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
                                保存
                            </button>
                            {noteErr && <p className="text-red-600">{noteErr}</p>}
                            {noteMsg && <p className="text-green-700">{noteMsg}</p>}
                        </div>
                    </AccordionContent>
                </AccordionItem>

                {/* 最近のメモ一覧 */}
                <AccordionItem value="recent" className="border rounded-md">
                    <AccordionTrigger className="px-4 py-3 text-lg font-medium">最近更新されたメモ</AccordionTrigger>
                    <AccordionContent className="p-4">
                        <div className="mb-3">
                            <button onClick={fetchRecent} className="rounded-md border px-3 py-1.5">再読込</button>
                        </div>
                        {recentLoading ? (
                            <p>読み込み中...</p>
                        ) : (
                            <div className="space-y-2">
                                {recentNotes.map((n) => (
                                    <div key={n.id} className="rounded border p-3">
                                        <div className="text-sm text-gray-600">
                                            user: {n.user_username} (id: {n.user}) / {n.user_email}
                                        </div>
                                        <div className="whitespace-pre-wrap mt-1">{n.content}</div>
                                        <div className="text-xs text-gray-500 mt-1">
                                            updated: {new Date(n.updated_at).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })}
                                        </div>
                                    </div>
                                ))}
                                {recentNotes.length === 0 && <p className="text-gray-600">メモはありません。</p>}
                            </div>
                        )}
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}