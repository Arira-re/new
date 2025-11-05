// 管理者専用ダッシュボード（拡張）
// - 企業アカウント付与/解除時にメモを送れるようにした（memo）
// - 任意ユーザーメモの作成フォームを追加
import React, { useState } from "react";
import api from "../../api/client";

export default function AdminDashboard() {
    // 企業化/解除フォーム
    const [identifier, setIdentifier] = useState("");
    const [identifierType, setIdentifierType] = useState("username");
    const [action, setAction] = useState("add");
    const [memo, setMemo] = useState("");
    const [result, setResult] = useState(null);
    const [err, setErr] = useState(null);
    const [loading, setLoading] = useState(false);

    // 任意メモフォーム
    const [noteIdentifier, setNoteIdentifier] = useState("");
    const [noteIdentifierType, setNoteIdentifierType] = useState("username");
    const [noteContent, setNoteContent] = useState("");
    const [noteCategory, setNoteCategory] = useState("general");
    const [noteResult, setNoteResult] = useState(null);
    const [noteErr, setNoteErr] = useState(null);
    const [noteLoading, setNoteLoading] = useState(false);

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

    const submitNote = async (e) => {
        e.preventDefault();
        setNoteErr(null); setNoteResult(null); setNoteLoading(true);
        try {
            const { data } = await api.post("/api/auth/admin/users/notes/", {
                identifier_type: noteIdentifierType,
                identifier: noteIdentifier,
                content: noteContent,
                category: noteCategory,
            });
            setNoteResult(data);
            setNoteContent("");
        } catch (e) {
            const msg = e?.response?.data?.detail || "エラーが発生しました";
            setNoteErr(Array.isArray(msg) ? msg.join(" / ") : msg);
        } finally {
            setNoteLoading(false);
        }
    };

    return (
        <div className="container mx-auto max-w-3xl py-8 space-y-10">
            <section className="border rounded-md p-4">
                <h2 className="text-xl font-bold mb-4">企業アカウント付与/解除</h2>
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
            </section>

            <section className="border rounded-md p-4">
                <h2 className="text-xl font-bold mb-4">ユーザーメモの追加</h2>
                <form onSubmit={submitNote} className="space-y-4">
                    <div className="flex gap-2">
                        <select value={noteIdentifierType} onChange={(e) => setNoteIdentifierType(e.target.value)}
                            className="rounded-md border px-2 py-1">
                            <option value="username">username</option>
                            <option value="email">email</option>
                            <option value="id">id</option>
                        </select>
                        <input value={noteIdentifier} onChange={(e) => setNoteIdentifier(e.target.value)} required
                            placeholder="ユーザーの識別子（username / email / id）"
                            className="grow rounded-md border px-3 py-1.5" />
                    </div>

                    <div className="flex gap-2">
                        <select value={noteCategory} onChange={(e) => setNoteCategory(e.target.value)}
                            className="rounded-md border px-2 py-1">
                            <option value="general">general</option>
                            <option value="role_change">role_change</option>
                            <option value="risk">risk</option>
                            <option value="support">support</option>
                        </select>
                        <textarea value={noteContent} onChange={(e) => setNoteContent(e.target.value)} rows={3}
                            placeholder="メモ内容"
                            className="grow rounded-md border px-3 py-2" />
                    </div>

                    <button type="submit" disabled={noteLoading}
                        className="rounded-md bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
                        {noteLoading ? "保存中..." : "メモを保存"}
                    </button>

                    {noteErr && <p className="text-red-600 mt-2">{noteErr}</p>}
                    {noteResult && (
                        <div className="mt-4 rounded-md border p-3 bg-gray-50">
                            <div className="text-green-700">{noteResult.detail}</div>
                        </div>
                    )}
                </form>
            </section>
        </div>
    );
}