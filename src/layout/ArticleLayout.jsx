import { useParams } from "react-router-dom";
import { articles } from "../assets/SeoTest.json";
import Seo from "../components/Seo";

export default function ArticleLayout() {
    const { id } = useParams();
    const article = articles.find(a => a.id === Number(id));

    if (!article) return <p>記事が見つかりません</p>;

    return (
        <div className="prose mx-auto">
            {/* ← 共通のヘルメット */}
            <Seo helmet={article} />

            {/* 記事本文 */}
            <h1>{article.title}</h1>
            <p>{article.content}</p>
        </div>
    );
}
