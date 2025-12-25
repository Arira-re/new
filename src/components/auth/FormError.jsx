export default function FormError({ message }) {
    if (!message) return null;
    return (
        <p className="text-sm text-red-600 whitespace-pre-line">
            {message}
        </p>
    );
}