
"use server"

import { Prisma } from "@prisma/client"
import { ledger, minor } from "@/lib/billing"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { z } from "zod"
import { getAuthorizedSession, refreshClassViews, type ActionResponse } from "@/lib/action-utils"

const PaymentSchema = z.object({
    studentId: z.string(),
    amount: z.coerce.number().min(0.01).max(20000000).multipleOf(0.01),
    monthPaidFor: z.iso.date().refine(value => value.endsWith("-01")),
    notes: z.string().nullish(),
})


export async function getFeeStatus(month: number, year: number) {
    try {
        const session = await auth()
        if (!session?.user?.id) return []

        const studentsWithData = await prisma.student.findMany({
            where: { teacherId: session.user.id, isActive: true },
            include: {
                agreements: true, payments: true,
                attendance: { where: { status: "PRESENT" } }
            },
            orderBy: { name: "asc" },
        })

        return studentsWithData.map((student) => {
            const { progress, due: remaining, active, status, paid: totalPaid } = ledger(student)
            // 2. Calculate month-specific paid (for UI indicator only)
            const paidThisMonth = student.payments.filter(p => {
                const d = new Date(p.monthPaidFor)
                return d.getUTCFullYear() === year && d.getUTCMonth() === month
            }).reduce((sum, p) => sum + minor(p), 0) / 100

            return {
                ...student,
                monthlyFee: active.paise / 100,
                totalPaid: Number(totalPaid),
                paidThisMonth: Number(paidThisMonth),
                remaining: Number(remaining),
                status,
                progress, // Pass the full progress object
            }
        })
    } catch (error) {
        console.error("getFeeStatus Error:", error)
        throw error
    }
}

export async function addPayment(formData: FormData): Promise<ActionResponse> {
    try {
        const session = await getAuthorizedSession()

        const raw = {
            studentId: formData.get("studentId"),
            amount: formData.get("amount"),
            monthPaidFor: formData.get("monthPaidFor"),
            notes: formData.get("notes"),
        }

        const validated = PaymentSchema.safeParse(raw)
        if (!validated.success) {
            return {
                success: false,
                error: "Invalid data",
                validationErrors: validated.error.flatten().fieldErrors as Record<string, string[]>
            }
        }

        const { studentId, amount, monthPaidFor, notes } = validated.data
        const reference = z.uuid().safeParse(formData.get("reference"))
        if (!reference.success) return { success: false, error: "Missing payment reference" }
        const bank = String(formData.get("bankReference") ?? "").trim().toUpperCase()
        if (bank && !/^[A-Z0-9]{6,64}$/.test(bank)) return { success: false, error: "Invalid bank reference" }
        const paymentDate = new Date(monthPaidFor)

        const student = await prisma.student.findUnique({
            where: { id: studentId }
        })

        if (!student || student.teacherId !== session.user.id) {
            return { success: false, error: "Unauthorized or Student not found" }
        }

        if (!student.isActive) {
            return { success: false, error: "Cannot record payment for inactive student" }
        }

        if (amount <= 0) {
            return { success: false, error: "Amount must be greater than 0" }
        }

        await prisma.payment.create({
            data: {
                studentId,
                amount: Number(amount),
                amountPaise: Math.round(amount * 100),
                reference: bank ? session.user.id + ":" + bank : reference.data,
                monthPaidFor: paymentDate,
                notes,
                status: "PAID",
            },
        })

        refreshClassViews()

        return { success: true }
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
            return { success: false, error: "Payment reference already recorded. Check the receipt." }
        console.error("addPayment Error:", error)
        return { success: false, error: "Failed to add payment" }
    }
}

export async function getRecentPayments(limit = 10) {
    try {
        const session = await auth()
        if (!session?.user?.id) return []

        return await prisma.payment.findMany({
            where: {
                student: {
                    teacherId: session.user.id
                }
            },
            include: {
                student: {
                    select: {
                        name: true
                    }
                }
            },
            orderBy: {
                date: "desc"
            },
            take: limit
        })
    } catch (error) {
        console.error("getRecentPayments Error:", error)
        throw error
    }
}

export async function deletePayment(paymentId: string): Promise<ActionResponse> {
    try {
        const session = await getAuthorizedSession()

        const payment = await prisma.payment.findUnique({
            where: { id: paymentId },
            include: { student: true }
        })

        if (!payment || payment.student.teacherId !== session.user.id) {
            return { success: false, error: "Unauthorized or Payment not found" }
        }

        if (payment.refundOf) return { success: false, error: "Refund records must be retained." }
        await prisma.payment.delete({
            where: { id: paymentId }
        })

        refreshClassViews()

        return { success: true }
    } catch (error) {
        console.error("deletePayment Error:", error)
        return { success: false, error: "Failed to delete payment" }
    }
}
