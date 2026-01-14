import React, { useState } from "react";
import EventSearchBar from "./EventSearchBar";

export default function MobileSearchOverlay({
    value,
    onChange,
    onSubmit,
    triggerLabel = "検索",
    closeLabel = "✕",
    title = "検索",
}) {
    const [open, setOpen] = useState(false);

    const handleSubmit = () => {
        if (typeof onSubmit === "function") onSubmit();
    };

    return (
        <>
            {/* モバイル検索（ページ最上部） */}
            <div className="mb-4 md:hidden">
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-left text-sm text-gray-700"
                >
                    {triggerLabel}
                </button>
            </div>

            {open ? (
                <div className="fixed inset-0 z-50 bg-white md:hidden">
                    <button
                        type="button"
                        aria-label="Close search"
                        onClick={() => setOpen(false)}
                        className="absolute inset-0"
                        tabIndex={-1}
                    />

                    <div className="relative mx-auto w-full max-w-lg px-4">
                        <div className="bg-white p-3">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    handleSubmit();
                                }}
                            >
                                <div className="flex items-center gap-5 text-black">
                                    <div className="flex-1">
                                        <EventSearchBar
                                            value={value}
                                            onChange={onChange}
                                            autoFocus
                                            onSubmit={handleSubmit}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setOpen(false)}
                                        className="whitespace-nowrap text-sm text-gray-600"
                                    >
                                        {closeLabel}
                                    </button>
                                </div>
                                <div className="sr-only">{title}</div>
                            </form>
                        </div>
                    </div>
                </div>
            ) : null}
        </>
    );
}
