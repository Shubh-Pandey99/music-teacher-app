"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen } from "lucide-react"
import { LogoutButton } from "../auth/logout-button"
import { ThemeToggle } from "./theme-toggle"
import { sections, currentSection } from "./navigation"

export function SideNav() {
    const path = usePathname()
    return (
        <aside className="hidden md:flex sticky top-0 h-dvh w-52 lg:w-60 shrink-0 flex-col border-r bg-card/70 backdrop-blur-xl p-4">
            <div className="flex items-center justify-between pl-2">
                <Link href="/dashboard" className="flex items-center gap-2 font-semibold tracking-tight">
                    <BookOpen size={19} /> TeacherPro
                </Link>
                <ThemeToggle />
            </div>
            <nav className="mt-10 grow space-y-1 overflow-y-auto">
                {sections.map(({ name, href, icon: Icon }) => (
                    <Link key={href} href={href} aria-current={currentSection(path, href)}
                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-muted-foreground hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:text-foreground aria-[current=page]:font-semibold">
                        <Icon size={17} /> {name}
                    </Link>
                ))}
            </nav>
            <LogoutButton />
        </aside>
    )
}
