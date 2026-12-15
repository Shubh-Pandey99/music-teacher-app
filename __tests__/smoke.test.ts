import { describe, expect, it } from "vitest"
import { reportPeriod } from "@/lib/date-utils"
import { attendanceRate, csvName } from "@/lib/report-utils"

describe("Reports and fees", () => {
    it("keeps January and rejects invalid query parameters", () => {
        const now = new Date(2026, 4, 2)
        expect(reportPeriod("0", "2025", now)).toEqual({ currentMonth: 0, currentYear: 2025 })
        expect(reportPeriod("12", "bad", now)).toEqual({ currentMonth: 4, currentYear: 2026 })
    })

    it("uses only marked classes for attendance", () => {
        expect(attendanceRate(3, 1)).toBe("75%")
        expect(attendanceRate(0, 0)).toBe("—")
    })

    it("preserves CSV names and protects spreadsheet readers from formulas", () => {
        expect(csvName('Rao, "A"')).toBe('"Rao, ""A"""')
        expect(csvName("=1+2")).toBe("\"'=1+2\"")
    })
})
