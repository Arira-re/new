import Seo from "../../components/Seo.jsx";
export default function Contact() {
    return (
        <>
            <Seo
                title="お問い合わせ"
                description="サービスに関するご質問・ご要望・不具合報告などはこちらのお問い合わせフォームからご連絡ください。"
            />
            <h2>Contact</h2>
            <p>中身がスッカスカ</p>
            <p >なんでこれでいいとおもったんですか</p>
            <iframe src="https://docs.google.com/forms/d/e/1FAIpQLSc4qyMktYoiK8qRhioG8onvXPOzIt1WKDNdi_Vzt4TMkMrs0A/viewform?embedded=true"
                className="w-full h-[1600px] md:h-[1200px] border-0">読み込んでいます…</iframe>
        </>
    );
}
