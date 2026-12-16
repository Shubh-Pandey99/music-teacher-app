
"use server"

import { localDay } from "@/lib/session-days"
import { z } from "zod"
import { hasSessions } from "@/lib/session-schema"
import { prisma } from "@/lib/prisma"

const attendanceStatusSchema = z.enum(["PRESENT", "ABSENT", "HOLIDAY", "CANCELLED"])


const upsertAttendanceSchema = z.object({
    studentId: z.string(),
    date: z.date(),
    status: attendanceStatusSchema,
})



import { dateUtils, getAuthorizedSession, refreshClassViews, type ActionResponse } from "@/lib/action-utils"


export async function getAttendanceByDate(date: Date) {
    try {
        const session = await getAuthorizedSession()

        // Validate date
        if (isNaN(date.getTime())) {
            throw new Error("Invalid date provided")
        }

        const startOfDay = new Date(date.toISOString().slice(0, 10))
        const endOfDay = new Date(startOfDay.getTime() + 86400000 - 1)

        const students = await prisma.student.findMany({
            where: { teacherId: session.user.id, isActive: true },
            include: { schedules: true },
            orderBy: { name: "asc" },
        })

        const sessions = await hasSessions()
        const attendance = await prisma.attendance.findMany({
            select: { studentId: true, status: true },
            where: {
                sessionKey: sessions ? "daily" : undefined,
                student: { teacherId: session.user.id, isActive: true },
                date: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
            },
        })

        // Fetch ALL present attendance and ALL payments for these students to calculate their lifecycle progress
        const studentsData = await prisma.student.findMany({
            where: { teacherId: session.user.id, isActive: true },
            include: {
                attendance: { where: { status: "PRESENT" }, select: { id: true } },
                payments: true
            }
        })

        const countsMap: Record<string, number> = {}
        studentsData.forEach(s => {
            const totalPaid = s.payments.reduce((sum, p) => sum + Number(p.amount), 0)
            const paidCycles = Math.floor(totalPaid / (Number(s.monthlyFee) || 1))

            const progress = dateUtils.getStudentProgress(s.attendance.length, s.monthlyQuota, paidCycles)
            countsMap[s.id] = Number(progress.displayCount)
        })

        return { success: true, sessions, students, attendance, monthlyCounts: countsMap }
    } catch (error) {
        console.error("getAttendanceByDate Error:", error)
        return { success: false, error: "Failed to load attendance data", students: [], attendance: [], monthlyCounts: {} }
    }
}

export async function upsertAttendance(rawStudentId: string, rawDate: Date, rawStatus: string): Promise<ActionResponse> {
    try {
        const session = await getAuthorizedSession()

        const { studentId, date, status } = upsertAttendanceSchema.parse({
            studentId: rawStudentId,
            date: rawDate,
            status: rawStatus,
        })

        if (isNaN(date.getTime())) {
            return { success: false, error: "Invalid date" }
        }

        const normalizedDate = new Date(date.toISOString().slice(0, 10))
        const today = new Date(localDay())

        if (normalizedDate > today) {
            return { success: false, error: "Cannot mark attendance for future dates" }
        }

        const student = await prisma.student.findUnique({
            where: { id: studentId },
            select: { id: true, teacherId: true, monthlyQuota: true, joiningDate: true, isActive: true, monthlyFee: true }
        })

        if (!student || student.teacherId !== session.user.id) {
            return { success: false, error: "Unauthorized or Student not found" }
        }

        if (!student.isActive) {
            return { success: false, error: "Cannot mark attendance for inactive student" }
        }

        if (student.joiningDate && normalizedDate < new Date(student.joiningDate.toISOString().slice(0, 10))) {
            return { success: false, error: "Cannot mark attendance before student joining date" }
        }

        const sessions = await hasSessions()
        const totalPresents = await prisma.attendance.count({
            where: {
                studentId,
                status: "PRESENT",
                NOT: { date: normalizedDate, sessionKey: sessions ? "daily" : undefined }
            }
        })

        const totalPaid = await prisma.payment.aggregate({
            where: { studentId },
            _sum: { amount: true }
        })

        const quota = student.monthlyQuota || 12
        const paidCycles = Math.floor(Number(totalPaid._sum.amount || 0) / (Number(student.monthlyFee) || 1))

        // A class is 'Extra' if the total count (including this one if it's PRESENT) 
        // exceeds the total paid capacity.
        const isExtra = status === "PRESENT" && (totalPresents + 1 > (paidCycles * quota))

        if (sessions) {
            await prisma.attendance.upsert({
                where: { studentId_date_sessionKey: { studentId, date: normalizedDate, sessionKey: "daily" } },
                update: { status, isExtra },
                create: { studentId, date: normalizedDate, status, isExtra },
            })
        } else {
            // Prisma no longer models the original two-column conflict target.
            // A concurrent migration drops this index, so a stale write fails safely.
            const written = await prisma.$executeRaw`
                INSERT INTO "Attendance" ("id", "studentId", "date", "status", "isExtra")
                SELECT ${crypto.randomUUID()}, "id", ${normalizedDate}, ${status}::"AttendanceStatus", ${isExtra}
                FROM "Student"
                WHERE "id" = ${studentId} AND "teacherId" = ${session.user.id} AND "isActive"
                ON CONFLICT ("studentId", "date") DO UPDATE
                SET "status" = EXCLUDED."status", "isExtra" = EXCLUDED."isExtra"
            `
            if (written !== 1) return { success: false, error: "Student unavailable" }
        }

        refreshClassViews()
        return { success: true }
    } catch (error) {
        console.error("Attendance Error:", error)
        return { success: false, error: "Something went wrong" }
    }
}
