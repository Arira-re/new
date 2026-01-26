import React from "react";

export default function MainImageAndPublishSection({
    isPastEvent,
    mainImage,
    title,
    fileInputRef,
    onSelectFile,
    imageUploading,
    onTriggerFileSelect,
    imageErr,
    isPublished,
    onChangeIsPublished,
}) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
                メイン画像 & 公開設定
            </label>
            {/* 公開不可の警告 */}
            {isPastEvent && (
                <div className="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                    このイベントは開催日時がすべて過去のため、公開と編集を保存することはできません。
                    <br />
                    イベント作成から新規で作り直しをお願いします。
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 md:gap-6 p-4 border rounded-2xl bg-white shadow-sm">
                {/* --- メイン画像プレビュー --- */}
                <div className="col-span-1 flex flex-col items-center">
                    <div className="w-full aspect-video rounded-xl border border-gray-200 bg-gray-100 overflow-hidden flex items-center justify-center">
                        {mainImage ? (
                            <img
                                src={mainImage}
                                alt={title || "main image"}
                                className="object-cover w-full h-full"
                            />
                        ) : (
                            <span className="text-xs text-gray-400">No Image</span>
                        )}
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={onSelectFile}
                    />

                    <button
                        type="button"
                        onClick={onTriggerFileSelect}
                        disabled={imageUploading}
                        className="mt-3 w-full rounded-md bg-white border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
                    >
                        {imageUploading ? "アップロード中..." : "画像を変更する"}
                    </button>

                    {imageErr && <p className="mt-1 text-xs text-red-600">{imageErr}</p>}
                </div>
                {/* --- 公開設定（トグル） --- */}
                <div className="col-span-2 flex flex-col justify-center">
                    <p className="text-sm font-medium text-gray-800 m-0">推奨画像</p>
                    <p className="mt-0 text-[11px] text-gray-500">
                        jpg / jpeg / png ・ 最大 15MB
                        <br /> 推奨アスペクト比 16:9or4:3
                        <br />推奨解像度 1280x720px以上
                    </p>
                    <p className="text-sm font-medium text-gray-800 mb-2">公開設定</p>

                    <label className="flex items-center gap-3 cursor-pointer">
                        <div className="relative">
                            <input
                                type="checkbox"
                                checked={isPublished}
                                onChange={(e) => onChangeIsPublished(e.target.checked)}
                                className="sr-only peer"
                                disabled={isPastEvent}
                            />
                            <div className="w-12 h-6 bg-gray-300 peer-checked:bg-indigo-600 rounded-full transition-all"></div>
                            <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-all peer-checked:translate-x-6"></div>
                        </div>
                        <span className="text-sm text-gray-900 select-none">
                            {isPublished ? "公開中" : "非公開"}
                        </span>
                    </label>

                    <p className="mt-2 text-xs text-gray-500 leading-relaxed">
                        「公開中」にするとイベント一覧に表示され、誰でも閲覧可能になります。
                        <br />※ 初めての公開時を起点に、それ以降の編集は編集日時が更新されます。
                    </p>
                </div>
            </div>
        </div>
    );
}
