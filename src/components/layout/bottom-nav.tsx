"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { sections, currentSection } from "./navigation"

export function BottomNav() {
    const path = usePathname()
    return (
        <nav className="fixed bottom-0 inset-x-0 z-50 grid grid-cols-5 border-t bg-card/90 backdrop-blur-xl pb-safe md:hidden">
            {sections.map(({ name, short, href, icon: Icon }) => (
                <Link key={href} href={href} aria-label={name} aria-current={currentSection(path, href)}
                    className="flex flex-col items-center justify-center gap-1 py-3 text-xs text-muted-foreground border-t-2 border-transparent aria-[current=page]:border-primary aria-[current=page]:text-foreground aria-[current=page]:font-semibold">
                    <Icon size={18} /> {short}
                </Link>
            ))}
        </nav>
    )
}
