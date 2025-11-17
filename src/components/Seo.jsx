import { Helmet } from "react-helmet-async";

export default function Seo({ helmet }) {
    return (
        <Helmet>
            <title>{helmet.title}</title>
            <meta name="description" content={helmet.description} />
            <meta name="keywords" content={helmet.keywords} />
        </Helmet>
    );
}
