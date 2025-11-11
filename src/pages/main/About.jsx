import { Helmet } from "react-helmet-async";
export default function About() {
    return (
        <>
            <Helmet>
                <title>Aboutページ</title>
                <meta name="description" content="これはAboutページのようです…たぶん" />
            </Helmet>

            <h2>About</h2>
        </>
    );
}
