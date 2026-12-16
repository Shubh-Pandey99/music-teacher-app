"use server"

import { getAuthorizedSession } from "@/lib/action-utils"
import { answerFor, lessonSummary, parseQuestion } from "@/lib/assistant"
import { capabilities } from "@/lib/session-schema"
import { prisma } from "@/lib/prisma"

type Answer = { text: string; href?: string }

export async function ask(_: Answer[], form: FormData): Promise<Answer[]> {
    const { user } = await getAuthorizedSession()
    const teacherId = user.id
    const value = form.get("question")
    const q = typeof value === "string" && value.length <= 150 && parseQuestion(value)
    if (!q) return [{ text: "Try a question below. This tool can only look up records and draft text." }]
    const { keys, billing } = await capabilities()
    if (q.kind === "schedule") {
        if (!keys) return [{ text: "Group sessions need the database update. Open the daily roll instead.", href: "/attendance?date=" + q.day }]
        const lessons = await prisma.lesson.findMany({
            where: { teacherId, day: q.day }, orderBy: { time: "asc" },
            select: { time: true, state: true, day: true, zone: true,
                group: { select: { name: true, course: { select: { name: true } } } } },
        })
        const href = "/attendance?date=" + q.day
        return lessons.length ? lessons.map(l => ({ text: lessonSummary(l), href })) :
            [{ text: "No group sessions on " + q.day + ". Check the daily roll for private classes.", href }]
    }
    const students = await prisma.student.findMany({
        where: { teacherId, isActive: true, ...(q.name ? { name: { contains: q.name, mode: "insensitive" } } : {}) },
        select: {
            id: true, name: true, monthlyFee: true, monthlyQuota: true,
            attendance: { select: { date: true, status: true } },
            payments: { select: { id: true, amount: true, amountPaise: billing, refundOf: billing, date: true } },
            agreements: billing,
        }, orderBy: { name: "asc" },
    })
    if (q.name && students.length > 1) return students.map(s => ({
        text: "Multiple matches. Check the profile for " + s.name + " before drafting.",
        href: "/students/" + s.id,
    }))
    const answers = students.map(s => ({ text: answerFor(s, q.kind), href: "/students/" + s.id })).filter(a => a.text)
    return answers.length ? answers : [{ text: q.name ? "No matching active learner." : "No outstanding balances for active students." }]
}
