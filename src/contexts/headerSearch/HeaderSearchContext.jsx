import { createContext, useContext } from "react";

export const HeaderSearchContext = createContext(null);

export function useHeaderSearchContext() {
    const ctx = useContext(HeaderSearchContext);
    if (!ctx) {
        throw new Error("useHeaderSearchContext must be used within HeaderSearchProvider");
    }
    return ctx;
}
