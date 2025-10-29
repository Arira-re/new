export default function Header() {
    return (
        <header className="bg-blue-500 text-white p-4">
            <div className="container mx-auto flex justify-between items-center">
                <a href="/" className="text-xl font-bold text-2xl">MySite</a>
                <nav>
                    <a href="/" className="mr-4 hover:underline">Home</a>
                    <a href="/about" className="hover:underline">About</a>
                    <a href="/contact" className="ml-4 hover:underline">Contact</a>
                </nav>
            </div>
        </header>
    );
}