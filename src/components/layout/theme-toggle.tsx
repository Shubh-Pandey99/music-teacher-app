"use client"

import { useTheme } from "next-themes"
import { useState } from "react"
import { Sun, Moon } from "lucide-react"

export function ThemeToggle({ className }: { className?: string }) {
    const { theme, setTheme } = useTheme()
    const [animating, setAnimating] = useState(false)
    const isDark = theme === "dark"

    function toggle() {
        setAnimating(true)
        setTheme(isDark ? "light" : "dark")
        setTimeout(() => setAnimating(false), 500)
    }

    return (
        <button
            onClick={toggle}
            className={`theme-toggle ${className ?? ""}`}
            aria-label="Toggle light or dark theme"
        >
            <span className={animating ? "animate-theme-flip" : ""}>
                <Sun className="hidden dark:block h-4 w-4" />
                <Moon className="dark:hidden h-4 w-4" />
            </span>
        </button>
    )
}
