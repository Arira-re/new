import { useEffect, useRef } from "react";
import { useHeaderSearchContext } from "@/contexts/headerSearch/HeaderSearchContext";

/**
 * ページ側から Header の検索バー表示（Mobile）を宣言する。
 * - マウント時: 指定値に更新
 * - アンマウント時: 元の値に戻す
 */
export default function useHeaderSearch({ mobile = false } = {}) {
    const { mobileSearchEnabled, setMobileSearchEnabled } = useHeaderSearchContext();
    const prevRef = useRef(mobileSearchEnabled);

    useEffect(() => {
        prevRef.current = mobileSearchEnabled;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        setMobileSearchEnabled(Boolean(mobile));
        return () => {
            setMobileSearchEnabled(prevRef.current);
        };
    }, [mobile, setMobileSearchEnabled]);
}
