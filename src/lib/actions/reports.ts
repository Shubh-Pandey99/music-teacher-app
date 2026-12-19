
"use server"

import { ledger, minor } from "@/lib/billing"
import { billingRelations } from "@/lib/session-schema"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"


export async function getMonthlyReport(month: number, year: number) {
    try {
        const session = await auth()
        if (!session?.user?.id) return { reportData: [], summary: { totalCollected: 0, totalPending: 0 } }

        const startOfMonth = new Date(Date.UTC(year, month, 1))
        const nextMonth = new Date(Date.UTC(year, month + 1, 1))

        const allStudentsWithData = await prisma.student.findMany({
            where: { teacherId: session.user.id },
            include: {
                attendance: { select: { date: true, status: true } },
                ...await billingRelations()
            },
            orderBy: { name: "asc" },
        })

        let totalCollected = 0
        let totalPending = 0

        const studentReports = allStudentsWithData.map((student) => {
            // 1. Monthly Activity
            const monthAttendance = student.attendance.filter(a =>
                a.date >= startOfMonth && a.date < nextMonth
            )
            const presentCount = monthAttendance.filter(a => a.status === "PRESENT").length
            const absentCount = monthAttendance.filter(a => a.status === "ABSENT").length

            const monthPayments = student.payments.filter(p => {
                const d = new Date(p.monthPaidFor)
                // Use UTC to match the YYYY-MM-DD format sent by the dialog
                return d.getUTCFullYear() === year && d.getUTCMonth() === month
            })
            const paidThisMonth = monthPayments.reduce((sum, p) => sum + minor(p), 0) / 100

            const { progress, due: pending, active, status } = ledger(student)
            totalCollected += Number(paidThisMonth)
            totalPending += Number(pending)

            return {
                id: student.id,
                name: student.isActive ? student.name : student.name + " (archived)",
                present: Number(presentCount),
                absent: Number(absentCount),
                plan: active.kind, quota: active.kind === "PACKAGE" ? active.classes : 0,
                batchProgress: Number(progress.displayCount),
                fee: active.paise / 100,
                paid: Number(paidThisMonth),
                pending: Number(pending),
                status
            }
        })

        return {
            reportData: studentReports,
            summary: {
                totalCollected: Number(totalCollected.toFixed(2)),
                totalPending: Number(totalPending.toFixed(2))
            }
        }
    } catch (error) {
        console.error("getMonthlyReport Error:", error)
        throw error
    }
}
