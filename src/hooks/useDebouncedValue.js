import { useEffect, useState } from "react";

export default function useDebouncedValue(value, delayMs = 500) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const t = window.setTimeout(() => setDebouncedValue(value), delayMs);
        return () => window.clearTimeout(t);
    }, [value, delayMs]);

    return debouncedValue;
}
