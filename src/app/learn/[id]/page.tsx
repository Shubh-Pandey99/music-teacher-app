import { capabilities } from "@/lib/session-schema"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { localDay } from "@/lib/session-days"
import { reserve } from "@/lib/actions/trials"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export const dynamic = "force-dynamic"
export const metadata = { robots: { index: false, follow: false } }

export default async function TeacherPage({ params, searchParams }: {
    params: Promise<{ id: string }>; searchParams: Promise<{ result?: string }>
}) {
    if (!(await capabilities()).portals) return <p>This page will be available after the database update.</p>
    const { id } = await params
    const { result } = await searchParams
    const page = await prisma.teachingPage.findFirst({ where: { id, published: true } })
    if (!page) notFound()
    const slots = await prisma.lesson.findMany({ where: {
        teacherId: page.teacherId, state: "Scheduled", trial: { converted: false, learner: null },
        day: { gte: localDay("UTC") },
    }, orderBy: [{ day: "asc" }, { time: "asc" }], select: {
        day: true, time: true, zone: true, trial: { select: { id: true } },
    } })
    const available = slots.filter(l => l.day > localDay(l.zone))
    return <article className="mx-auto max-w-xl space-y-6 px-5 py-12">
        <p className="text-sm font-medium tracking-wide">TeacherPro</p>
        <h1 className="break-words text-4xl font-semibold">{page.label}</h1>
        <p className="break-words">{page.subjects}</p>
        {result && <p role="status">{result === "booked" ? "Trial reserved. The teacher can contact you by email." :
            result === "unavailable" ? "That slot is unavailable. Choose another." : "Check your details or try again later."}</p>}
        {!available.length ? <p>No upcoming trials available.</p> :
            <form action={reserve.bind(null,id)} className="glass space-y-4 rounded-xl p-5">
                <h2 className="text-xl font-medium">Book a trial</h2>
                <label className="block">Available times<select className="block w-full rounded-md border bg-card p-2" name="slot" required>
                    {available.map(l => <option key={l.trial!.id} value={l.trial!.id}>{l.day} · {l.time} {l.zone}</option>)}
                </select></label>
                <label className="block">Learner first name<Input name="learner" required minLength={2} maxLength={80} /></label>
                <label className="block">Adult contact email<Input type="email" name="contact" required maxLength={160} /></label>
                <label className="block"><input type="checkbox" required name="consent" /> I am the adult learner or guardian and agree to share these details with this teacher for the trial.</label>
                <Button>Reserve trial</Button>
            </form>}
    </article>
}
