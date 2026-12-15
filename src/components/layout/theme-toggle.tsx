"use client"

import { useTheme } from "next-themes"
import { Sun, Moon } from "lucide-react"

export function ThemeToggle() {
    const { theme, setTheme } = useTheme()
    return (
        <button type="button" aria-label="Toggle light or dark theme"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="grid size-10 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground">
            <Sun className="hidden dark:block" size={17} />
            <Moon className="dark:hidden" size={17} />
        </button>
    )
}
