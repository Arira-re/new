import { Helmet } from "react-helmet-async";
export default function About() {
    return (
        <div>
            <Helmet>
                <title>Aboutページ</title>
                <meta name="description" content="これはAboutページのようです…たぶん" />
            </Helmet>
            <p>これはAboutページなのか？</p>
        </div>
    );
}
