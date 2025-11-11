import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Test from "./Test.jsx";
export default function Home() {
    return (
        <>
            <Helmet>
                <title>ホームページ</title>
                <meta name="description" content="ここはホームページのようです…たぶん" />
            </Helmet>
            <h2>ここはホームページのようです…たぶん</h2>
            <Link to="/test">Test</Link>
            <p></p>
            <Test />
        </>
    );
}