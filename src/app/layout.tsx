import type { Metadata, Viewport } from "next"
import "./globals.css"
import { NavigationWrapper } from "@/components/layout/navigation-wrapper"
import { ThemeProvider } from "@/components/layout/theme-provider"
import { Toaster } from "sonner"


export const metadata: Metadata = {
    title: "TeacherPro",
    description: "The all-in-one studio management platform for music teachers",
    keywords: ["music teacher", "student management", "attendance tracking", "fee management"],
}

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
}

export default function RootLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className="antialiased min-h-screen bg-background font-sans">
                <ThemeProvider
                    attribute="class"
                    defaultTheme="light"
                    enableSystem={false}
                    disableTransitionOnChange={false}
                >
                    <NavigationWrapper>
                        {children}
                    </NavigationWrapper>
                    <Toaster
                        richColors
                        position="top-right"
                        toastOptions={{
                            className: "rounded-xl border border-border text-sm font-medium",
                        }}
                    />
                </ThemeProvider>
            </body>
        </html>
    )
}
