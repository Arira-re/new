import { Helmet } from "react-helmet-async";
export default function Home() {
    return (
        <div>
            <Helmet>
                <title>ホームページ</title>
                <meta name="description" content="ここはホームページのようです…たぶん" />
            </Helmet>
            <h2>ここはホームページのようです…たぶん</h2>
            <a href="/test" className="text-2xl">Test</a>
        </div>
    );
}

