import { Helmet } from "react-helmet-async";
import Test from "./Test.jsx";
export default function Home() {
    return (
        <>
            <Helmet>
                <title>ホームページ</title>
                <meta name="description" content="ここはホームページのようです…たぶん" />
            </Helmet>
            <h2>ここはホームページのようです…たぶん</h2>
            <a href="/test">Test</a>
            <p></p>
            <Test />
        </>
    );
}

