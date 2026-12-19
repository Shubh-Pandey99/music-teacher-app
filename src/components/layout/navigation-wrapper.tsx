
"use client"

import { useEffect, useSyncExternalStore } from "react"
import { usePathname } from "next/navigation"
import { SideNav } from "./side-nav"
import { BottomNav } from "./bottom-nav"
import { MobileHeader } from "./mobile-header"
import { cn } from "@/lib/utils"

function subscribeToConnection(update: () => void) {
    window.addEventListener("offline", update)
    window.addEventListener("online", update)
    return () => {
        window.removeEventListener("offline", update)
        window.removeEventListener("online", update)
    }
}

function ConnectionNotice() {
    const offline = useSyncExternalStore(subscribeToConnection, () => !navigator.onLine, () => false)
    return (
        <div role="status">
            {offline && (
                <p className="border-b bg-muted px-4 py-3 text-sm">
                    <strong>You’re offline.</strong> Only open group rolls can be saved on this device.
                    Wait for the save confirmation. Reconnect and select Sync in Attendance before signing out.
                </p>
            )}
        </div>
    )
}

export function NavigationWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    useEffect(() => {
        if ("serviceWorker" in navigator && process.env.NODE_ENV === "production")
            navigator.serviceWorker.register("/worker.js").catch(() => undefined)
    }, [])
    const isPublicPage = pathname.startsWith("/learn/") || pathname === "/" || pathname === "/login" || pathname === "/signup"

    return (
        <div className="flex min-h-screen w-full flex-col md:flex-row">
            {!isPublicPage && <SideNav />}
            <div className={cn(
                "flex flex-col min-w-0 flex-1",
                !isPublicPage && "pb-20 md:pb-0"
            )}>
                {!isPublicPage && <MobileHeader />}
                {!isPublicPage && <ConnectionNotice />}
                <main className={cn("flex-1", !isPublicPage && "p-4 md:p-6 lg:p-8")}>
                    {children}
                </main>
            </div>
            {!isPublicPage && <BottomNav />}
        </div>
    )
}
