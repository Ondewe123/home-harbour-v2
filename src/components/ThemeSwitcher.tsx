"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";

export default function ThemeSwitcher() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    if (!mounted) {
        return (
            <button
                className="relative w-11 h-11 rounded-xl bg-input-bg border border-input-border flex items-center justify-center"
                aria-label="Toggle theme"
            >
                <span className="w-5 h-5" />
            </button>
        );
    }

    const isDark = theme === "dark";

    return (
        <button
            id="theme-toggle"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="relative w-11 h-11 rounded-xl bg-input-bg border border-input-border
                 flex items-center justify-center
                 hover:bg-brand-teal/10 hover:border-brand-teal/30
                 active:scale-95
                 transition-all duration-200 cursor-pointer"
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
            <Sun
                className={`w-5 h-5 text-brand-orange absolute transition-all duration-300
          ${isDark ? "opacity-0 rotate-90 scale-0" : "opacity-100 rotate-0 scale-100"}`}
            />
            <Moon
                className={`w-5 h-5 text-brand-teal absolute transition-all duration-300
          ${isDark ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-90 scale-0"}`}
            />
        </button>
    );
}
