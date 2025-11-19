import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Test from "./Test.jsx";
import Seo from "../../components/Seo.jsx";
export default function Home() {
    return (
        <>
            <Seo
                title="ホーム"
                description="サービスのトップページです。サービスの概要や使い方、最新情報などをご案内します。"
            />
            <h2>ここはホームページのようです…たぶん</h2>
            <Link to="/test">Test</Link>
            <Link to="/events">イベント一覧ページへ</Link>
            <p></p>
            <Test />
        </>
    );
}