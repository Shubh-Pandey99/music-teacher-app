import { expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { Balance } from "@/components/students/balance"
import { prisma } from "@/lib/prisma"

vi.mock("@/lib/action-utils", () => ({
    getAuthorizedSession: async () => ({ user: { id: "owner" } }),
}))
vi.mock("@/lib/actions/agreements", () => ({ changeBilling: vi.fn() }))
vi.mock("@/components/students/reminder", () => ({ Reminder: () => null }))
vi.mock("@/lib/prisma", () => ({
    prisma: {
        $queryRaw: vi.fn(async () => [{ billing: false, portals: false }]),
        student: { findFirstOrThrow: vi.fn(async () => ({
            monthlyFee: 100, monthlyQuota: 12,
            attendance: [{ status: "PRESENT", date: new Date("2026-01-01") }],
            payments: [{ id: "sample", amount: 10.25, date: new Date("2026-01-02") }],
        })) },
    },
}))

it("shows the signed-in teacher's balance without requiring newer billing columns", async () => {
    const html = renderToStaticMarkup(await Balance({ id: "learner" }))
    expect(prisma.student.findFirstOrThrow).toHaveBeenCalledWith({
        where: { teacherId: "owner", id: "learner" },
        include: {
            attendance: { select: { date: true, status: true } },
            agreements: false,
            payments: expect.objectContaining({
                select: expect.objectContaining({ refunds: false, amountPaise: false, refundOf: false, reference: false }),
            }),
        },
    })
    expect(html).toContain("₹89.75 due")
    expect(html).not.toContain("Record refund")
    expect(html).not.toContain("Add a dated plan")
})
