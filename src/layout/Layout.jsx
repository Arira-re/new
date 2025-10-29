import {Header, Footer} from "../components/index";

export default function Layout({ children }) {
    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="grow container mx-auto p-4">
                {children}
            </main>
            <Footer />
        </div>
    );
}