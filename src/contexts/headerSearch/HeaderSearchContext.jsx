import React, { createContext, useContext, useMemo, useState } from "react";

const HeaderSearchContext = createContext(null);

export function HeaderSearchProvider({ children }) {
    const [mobileSearchEnabled, setMobileSearchEnabled] = useState(false);
    const [debounceDelay, setDebounceDelay] = useState(300); // 反応速度調整用

    const value = useMemo(
        () => ({
            mobileSearchEnabled,
            setMobileSearchEnabled,
            debounceDelay,
            setDebounceDelay,
        }),
        [mobileSearchEnabled, debounceDelay]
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
