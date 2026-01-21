import { Outlet } from "react-router-dom";
import { Header, Footer } from "@/components/my-ui";
import { HeaderSearchProvider } from "@/contexts/headerSearch/HeaderSearchProvider";

export default function Layout() {
    return (
        <HeaderSearchProvider>
            <div className="min-h-dvh flex flex-col">
                <Header />
                <main className="flex-1 flex justify-center">
                    <div className="w-full p-2 sm:p-4">
                        <Outlet />
                    </div>
                </main>
                <Footer />
            </div>
        </HeaderSearchProvider>
    );
}