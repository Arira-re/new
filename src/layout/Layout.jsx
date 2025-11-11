import Header from "./Header"
import Footer from "./Footer";

export default function Layout({ children }) {
    return (
        <div className="flex flex-col min-h-screen">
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