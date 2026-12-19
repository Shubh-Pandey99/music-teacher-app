// @vitest-environment node
import { expect, it, vi } from "vitest"
import { prisma } from "@/lib/prisma"
import { setStudentActive } from "@/lib/actions/student"
import { getMonthlyReport } from "@/lib/actions/reports"
import { upsertAttendance } from "@/lib/actions/attendance"
vi.mock("@/auth", () => ({ auth: async () => ({ user: { id: "archive-owner" } }) }))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))

it.skipIf(!["postgresql://studio@127.0.0.1:5470/postgres", "postgresql://postgres:ci_only@localhost:5432/teacherpro_test"].includes(process.env.DATABASE_URL ?? ""))("retains archived marks and net receipts, isolates owners and restores", async () => {
    const owner = "archive-owner"
    const other = "archive-other"
    const date = new Date("2025-04-01")
    for (const id of [owner, other]) await prisma.teacher.create({ data: { id, email: id + "@example.invalid", password: "unused" } })
    try {
        for (const id of [owner, other]) await prisma.student.create({ data: {
            id, teacherId: id, name: "Test", monthlyFee: 100, joiningDate: date,
            attendance: { create: { date, status: "PRESENT" } },
            payments: { create: { id: id + "-pay", amount: 60, monthPaidFor: date } },
        } })
        await prisma.payment.create({ data: { studentId: owner, amount: -10, refundOf: owner + "-pay", monthPaidFor: date } })
        expect((await setStudentActive(other, false)).success).toBe(false)
        expect((await setStudentActive(owner, false)).success).toBe(true)
        expect((await upsertAttendance(owner, date, "ABSENT")).success).toBe(false)
        expect((await getMonthlyReport(3, 2025)).reportData).toMatchObject([{ present: 1, pending: 50, paid: 50 }])
        expect((await setStudentActive(owner, true)).success).toBe(true)
        expect((await upsertAttendance(owner, date, "ABSENT")).success).toBe(true)
    } finally {
        await prisma.payment.deleteMany({ where: { studentId: owner, refundOf: { not: null } } })
        await prisma.student.deleteMany({ where: { teacherId: { in: [owner, other] } } })
        await prisma.teacher.deleteMany({ where: { id: { in: [owner, other] } } })
    }
})
