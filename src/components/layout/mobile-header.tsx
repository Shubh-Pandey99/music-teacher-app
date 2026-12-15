
"use client"

import { Music2 } from "lucide-react"
import { ThemeToggle } from "./theme-toggle"

export function MobileHeader() {
    return (
        <header className="sticky top-0 z-40 md:hidden">
            {/* Glass backdrop */}
            <div className="absolute inset-0 bg-background/80 backdrop-blur-xl border-b border-border/60" />
            {/* Subtle bottom line */}
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

            <div className="relative flex h-14 items-center justify-between px-4">
                {/* Logo */}
                <div className="flex items-center gap-2">
                    <div className="bg-primary p-1.5 rounded-xl dark:shadow-[0_0_12px_rgba(139,92,246,0.4)]">
                        <Music2 className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <div>
                        <span className="font-bold text-sm text-foreground tracking-tight">TeacherPro</span>
                        <span className="text-[11px] text-muted-foreground uppercase tracking-widest ml-1.5">Studio</span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* Theme toggle in mobile header */}
                    <ThemeToggle />
                </div>
            </div>
        </header>
    )
}
