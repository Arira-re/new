import { Helmet } from "react-helmet-async";
import Seo from "../../components/Seo.jsx";
export default function About() {
    return (
        <>
            <Seo
                title="サービスについて"
                description="サービスの目的や特徴、運営者情報など、このサービスについての概要を紹介します。"
            />

            <h2>About</h2>
        </>
    );
}
