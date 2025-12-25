import { Outlet } from "react-router-dom";
import { Header, Footer } from "../components/my-ui";

export default function Layout() {
    return (
        <div className="min-h-dvh flex flex-col">
            <Header />
            <main className="flex-1 flex justify-center">
                <div className="w-full max-w-7xl px-4 py-6">
                    <Outlet />
                </div>
            </main>
            <Footer />
        </div>
    );
}