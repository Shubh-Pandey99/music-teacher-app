"use server"

import { z } from "zod"
import { Prisma } from "@prisma/client"
import { localDay } from "@/lib/session-days"
import { review, rowSchema } from "@/lib/import"
import { getAuthorizedSession, refreshClassViews } from "@/lib/action-utils"
import { prisma } from "@/lib/prisma"

export async function importRoster(rows: unknown) {
    const { user } = await getAuthorizedSession()
    const parsed = z.array(rowSchema).min(1).max(200).safeParse(rows)
    if (!parsed.success) return "Correct invalid rows before importing."
    try {
        await prisma.$transaction(async tx => {
            const existing = await tx.student.findMany({ where: { teacherId: user.id }, select: { name: true, phone: true } })
            if (review(parsed.data, existing).some(Boolean)) throw new Error("Duplicate")
            const joiningDate = new Date(localDay())
            const roster = parsed.data.map(row => ({ ...row, id: crypto.randomUUID() }))
            await tx.student.createMany({ data: roster.map(r => ({
                id: r.id, joiningDate, teacherId: user.id, name: r.name, phone: r.phone || null,
                monthlyFee: Number(r.fee), monthlyQuota: Number(r.quota),
            })) })
            await tx.schedule.createMany({ data: roster.flatMap(r =>
                [...new Set(r.days.split(" "))].map(day => ({ studentId: r.id, day }))) })
        }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
        refreshClassViews()
        return ""
    } catch {
        return "Import failed. Refresh the roster and check for duplicates before retrying."
    }
}
