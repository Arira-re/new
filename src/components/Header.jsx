export default function Header() {
    return (
        <header className="bg-blue-500 text-white p-4">
            <div className="container mx-auto flex justify-between items-center">
                <h1 className="text-xl font-bold">MySite</h1>
                <nav>
                    <a href="/" className="mr-4 hover:underline">Home</a>
                    <a href="/about" className="hover:underline">About</a>
                </nav>
            </div>
        </header>
    );
}