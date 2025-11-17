import { Header, Footer } from "../components/my-ui";
import Seo from "../components/Seo";
import { mainSeos } from "../assets/meinSeo.json";
import { useLocation } from "react-router-dom";

export default function Layout({ children }) {
    const path = useLocation().pathname;
    const mainSeo = mainSeos.find(a => a.path === path);
    return (
        <div className="flex flex-col min-h-screen">
            <Seo helmet={mainSeo} />
            <Header />
            <main className="flex-1 flex justify-center">
                <div className="w-full max-w-7xl px-4 py-6">
                    {children}
                </div>
            </main>
            <Footer />
        </div>
    );
}