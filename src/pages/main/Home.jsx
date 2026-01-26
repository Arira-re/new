import { Link } from "react-router-dom";
import Seo from "@/ui/Seo.jsx";
import useHeaderSearch from "@/ui/hooks/useHeaderSearch.js";
export default function Home() {
    useHeaderSearch({ mobile: true });

    return (
        <>
            <Seo
                title="ホーム"
                description="サービスのトップページです。サービスの概要や使い方、最新情報などをご案内します。"
            />
            <h2>ここはホームページのようです…たぶん</h2>
        </>
    );
}