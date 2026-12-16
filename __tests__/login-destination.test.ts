import { expect, it } from "vitest"
import { loginDestination } from "@/lib/login-destination"

function destination(callback: string) {
    const login = new URL("https://teacher.example/login")
    login.searchParams.set("callbackUrl", callback)
    return loginDestination(login)
}

it("retains the requested class or report after reauthentication", () => {
    expect(destination("https://teacher.example/attendance?date=2026-01-05")).toBe("/attendance?date=2026-01-05")
    expect(destination("/reports?month=0&year=2026")).toBe("/reports?month=0&year=2026")
})

it("defaults to the dashboard for unrelated, invalid or external destinations", () => {
    for (const value of ["", "https://[", "/login", "/api/backup", "//other.example/fees",
        "https://teacher.example//other.example", "https://other.example/attendance", "/fees-other"]) {
        expect(destination(value)).toBe("/dashboard")
    }
})
