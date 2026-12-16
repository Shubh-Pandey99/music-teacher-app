import { capabilities } from "@/lib/session-schema"
import { notFound } from "next/navigation"
import { getAuthorizedSession } from "@/lib/action-utils"
import { prisma } from "@/lib/prisma"
import { localDay } from "@/lib/session-days"
import { minor } from "@/lib/billing"
import { Print } from "./print"

export default async function Receipt({ params }: { params: Promise<{ id: string }> }) {
    const { user } = await getAuthorizedSession()
    if (!(await capabilities()).portals) return <p>This page will be available after the database update.</p>
    const { id } = await params
    const p = await prisma.payment.findFirst({ where: { id, student: { OR: [
        { teacherId: user.id },
        { grants: { some: { accountId: user.id, role: { in: ["GUARDIAN", "STUDENT"] } } } },
    ] } },
        include: { student: { select: { name: true, teacher: { select: { name: true } } } }, refunds: true } })
    if (!p) notFound()
    return <article className="mx-auto max-w-xl space-y-4 rounded-xl border bg-card p-6">
        <h1 className="text-2xl font-semibold">{p.refundOf ? "Refund record" : "Payment receipt"}</h1>
        <p>{p.student.teacher.name} · {localDay("Asia/Kolkata", p.date)}</p>
        <p className="break-all">Reference {p.id}</p>
        <p>Student · {p.student.name}</p>
        <p className="text-xl">₹{(Math.abs(minor(p)) / 100).toFixed(2)}</p>
        <p>Fee month · {p.monthPaidFor.toISOString().slice(0,7)}</p>
        {p.refundOf && <p>Original payment · {p.refundOf}</p>}
        {p.refunds.map(r => <p key={r.id}>Refunded ₹{(-minor(r)/100).toFixed(2)} on {localDay("Asia/Kolkata",r.date)}</p>)}
        <Print />
    </article>
}
