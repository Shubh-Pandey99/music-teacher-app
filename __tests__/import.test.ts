import { it, expect } from "vitest"
import { review } from "@/lib/import"

it("flags duplicates in a file and across existing records, plus invalid amounts and days", () => {
    const row = { name: "A Tutor", phone: "9876543210", days: "MON WED", quota: "8", fee: "25.50" }
    expect(review([row, row, { ...row, days: "MMM", fee: "-20" }], []))
        .toEqual(["", "Duplicate name and phone", "Check fee, days"])
    expect(review([row], [{ name: "a tutor ", phone: "+91 9876543210" }])[0]).toContain("Duplicate")
})
