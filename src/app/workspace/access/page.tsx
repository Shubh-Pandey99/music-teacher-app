import { localDay } from "@/lib/session-days"
import { capabilities } from "@/lib/session-schema"
import Link from "next/link"
import { accept, revoke } from "@/lib/actions/access"
import { getAuthorizedSession } from "@/lib/action-utils"
import { prisma } from "@/lib/prisma"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Invite } from "./invite"
import { minor } from "@/lib/billing"

export default async function Access({ searchParams }: { searchParams: Promise<{ invalid?: string }> }) {
    const { user } = await getAuthorizedSession()
    if (!(await capabilities()).portals) return <p>This page will be available after the database update.</p>
    const teacherId = user.id
    const [students, issued, shared] = await Promise.all([
        prisma.student.findMany({ where: { teacherId }, select: { id: true, name: true } }),
        prisma.accessGrant.findMany({ where: { teacherId }, include: {
            account: { select: { name: true } }, student: { select: { name: true } },
        } }),
        prisma.accessGrant.findMany({ where: { accountId: teacherId },
            include: { owner: { select: { name: true } } } }),
    ])
    return <div className="mx-auto max-w-2xl space-y-5 text-sm">
        <Link href="/dashboard" className="underline">Dashboard</Link>
        <h1 className="text-3xl font-semibold">Shared classes</h1>
        <form action={accept} className="space-y-3">
            <label className="block">One-time invitation code<Input name="code" required autoComplete="off" /></label>
            <Button>Accept invitation</Button>
            {(await searchParams).invalid && <p role="alert">This invitation is invalid, used, expired or your own.</p>}
        </form>
        {await Promise.all(shared.map(async grant => {
            const staff = grant.role === "STAFF"
            if (!staff && !grant.studentId) return null
            const student = staff ? null : await prisma.student.findFirst({
                where: { teacherId: grant.teacherId, id: grant.studentId!, grants: { some: { id: grant.id, accountId: user.id } } },
                select: { name: true, _count: { select: { attendance: { where: { status: "PRESENT" } } } },
                    payments: { select: { id: true, amount: true, amountPaise: true, date: true } } },
            })
            if (!staff && !student) return null
            const lessons = await prisma.lesson.findMany({ where: {
                teacherId: grant.teacherId,
                group: { course: { teacher: { grants: { some: { id: grant.id, accountId: user.id } } } },
                    enrolments: staff ? undefined : { some: { studentId: grant.studentId! } } },
            }, select: { day: true, time: true, zone: true, state: true, group: { select: { course: { select: { name: true } } } } },
            orderBy: [{ day: "asc" }, { time: "asc" }] })
            return <section className="glass space-y-3 rounded-xl p-5" key={grant.id}>
                <h2 className="font-semibold">{grant.owner.name} · {grant.role}</h2>
                {student && <p>{student.name} · {student._count.attendance} attended</p>}
                {lessons.map((l,i) => <p key={i}>{l.day} {l.time} {l.zone} · {l.group.course.name} · {l.state}</p>)}
                {student?.payments.map(p => <Link key={p.id} className="block underline" prefetch={false} href={"/students/receipt/" + p.id}>
                    Receipt · {localDay("Asia/Kolkata", p.date)} · ₹{minor(p) / 100}
                </Link>)}
            </section>
        }))}
        <section className="glass space-y-4 rounded-xl p-5">
            <h2 className="text-lg font-medium">Manage access to your classes</h2>
            <Invite students={students} />
            {issued.map(g => <form key={g.id} action={revoke.bind(null,g.id)} className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                <span>{g.role} · {g.student?.name ?? "All classes"} · {g.account ? g.account.name ?? "Accepted" : g.expires < new Date() ? "Expired" : "Pending"} · {g.id.slice(-6)}</span>
                <Button variant="outline">Revoke</Button>
            </form>)}
        </section>
    </div>
}
