import React, { useMemo, useState } from "react";
import { HeaderSearchContext } from "./HeaderSearchContext.jsx";

export function HeaderSearchProvider({ children }) {
    const [mobileSearchEnabled, setMobileSearchEnabled] = useState(false);
    const [debounceDelay, setDebounceDelay] = useState(300);

    const value = useMemo(
        () => ({
            mobileSearchEnabled,
            setMobileSearchEnabled,
            debounceDelay,
            setDebounceDelay,
        }),
        [mobileSearchEnabled, debounceDelay]
    );

    return (
        <HeaderSearchContext.Provider value={value}>
            {children}
        </HeaderSearchContext.Provider>
    );
}
