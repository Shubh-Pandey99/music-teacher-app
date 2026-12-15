import { CalendarCheck, ChartColumn, LayoutDashboard, Users, Wallet } from "lucide-react"

export const sections = [
    { name: "Dashboard", short: "Home", href: "/dashboard", icon: LayoutDashboard },
    { name: "Attendance", short: "Attend", href: "/attendance", icon: CalendarCheck },
    { name: "Students", short: "Students", href: "/students", icon: Users },
    { name: "Fees", short: "Fees", href: "/fees", icon: Wallet },
    { name: "Reports", short: "Reports", href: "/reports", icon: ChartColumn },
]

export function currentSection(path: string, href: string) {
    return path === href || path.startsWith(href + "/") ? "page" : undefined
}
