import { useCallback, useRef, useState } from "react";
import { uploadEventMainImage } from "@/event/hooks/eventEditImages";

export function useEventMainImageUpload({ id, setMainImage }) {
    const [imageUploading, setImageUploading] = useState(false);
    const [imageErr, setImageErr] = useState(null);
    const fileInputRef = useRef(null);

    const triggerFileSelect = useCallback(() => {
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
            fileInputRef.current.click();
        }
    }, []);

    const handleSelectFile = useCallback(
        async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;

            setImageErr(null);

            // 簡易バリデーション（バックエンド validators と合わせる）
            const maxBytes = 15 * 1024 * 1024;
            if (file.size > maxBytes) {
                setImageErr("ファイルサイズが大きすぎます（最大 15MB）。");
                return;
            }
            if (!/\.(jpe?g|png)$/i.test(file.name)) {
                setImageErr("拡張子が不正です（jpg / jpeg / png）。");
                return;
            }

            setImageUploading(true);
            try {
                const imageUrl = await uploadEventMainImage(id, file);
                setMainImage(imageUrl);
            } catch (error) {
                const detail = error?.response?.data?.detail;
                if (Array.isArray(detail)) {
                    setImageErr(detail.join(" / "));
                } else {
                    setImageErr(detail || "画像アップロードに失敗しました");
                }
            } finally {
                setImageUploading(false);
            }
        },
        [id, setMainImage]
    );

    return {
        fileInputRef,
        imageUploading,
        imageErr,
        triggerFileSelect,
        handleSelectFile,
    };
}
