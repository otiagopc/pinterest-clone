"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
    const [dark, setDark] = useState(false);

    useEffect(() => {
        document.body.classList.toggle("dark", dark);
    }, [dark]);

    return (
        <button
            className="header-icon"
            aria-label="Alternar tema"
            onClick={() => setDark(!dark)}
        >
            {dark ? "☀️" : "🌙"}
        </button>
    );
}
