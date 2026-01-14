import React, { createContext, useContext, useMemo, useState } from "react";

const HeaderSearchContext = createContext(null);

export function HeaderSearchProvider({ children }) {
    const [mobileSearchEnabled, setMobileSearchEnabled] = useState(false);

    const value = useMemo(
        () => ({
            mobileSearchEnabled,
            setMobileSearchEnabled,
        }),
        [mobileSearchEnabled]
    );

    return <HeaderSearchContext.Provider value={value}>{children}</HeaderSearchContext.Provider>;
}

export function useHeaderSearchContext() {
    const ctx = useContext(HeaderSearchContext);
    if (!ctx) {
        throw new Error("useHeaderSearchContext must be used within HeaderSearchProvider");
    }
    return ctx;
}
