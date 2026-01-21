import { Link } from "react-router-dom";
import Test from "./Test.jsx";
import Seo from "@/components/Seo.jsx";
import useHeaderSearch from "@/hooks/seatch/useHeaderSearch.js";
export default function Home() {
    useHeaderSearch({ mobile: true });

    return (
        <>
            <Seo
                title="ホーム"
                description="サービスのトップページです。サービスの概要や使い方、最新情報などをご案内します。"
            />
            <h2>ここはホームページのようです…たぶん</h2>
            <Link to="/test">Test</Link>
            <p></p>
            <Test />
        </>
    );
}