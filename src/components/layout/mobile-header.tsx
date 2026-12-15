import { BookOpen } from "lucide-react"
import { ThemeToggle } from "./theme-toggle"
import { LogoutButton } from "../auth/logout-button"

export function MobileHeader() {
    return (
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-card/90 backdrop-blur-xl px-4 md:hidden">
            <BookOpen size={18} />
            <span className="mr-auto font-semibold tracking-tight">TeacherPro</span>
            <ThemeToggle />
            <LogoutButton className="w-auto px-2" hideText />
        </header>
    )
}
