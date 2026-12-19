"use client"

import Link from "next/link"
import { useActionState, useState } from "react"
import { ArrowUpRight, CalendarDays, Wallet, UserRoundCheck, ChevronLeft } from "lucide-react"
import { ask } from "@/lib/actions/assistant"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const shortcuts = [
    { label: "Tomorrow’s classes", question: "Classes tomorrow", icon: CalendarDays },
    { label: "Outstanding fees", question: "Who owes fees?", icon: Wallet },
    { label: "Repeated absences", question: "Who missed their last two classes?", icon: UserRoundCheck },
]

export default function Assistant() {
    const [answers, action, pending] = useActionState(ask, [])
    const [question, setQuestion] = useState("")
    const [submitted, setSubmitted] = useState("")
    return <div className="mx-auto max-w-3xl space-y-6">
        <Link href="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline">
            <ChevronLeft size={16} /> Dashboard
        </Link>
        <header className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">Teaching assistant</h1>
            <p className="text-sm text-muted-foreground">Check your records or draft a reminder. Nothing is sent or changed.</p>
        </header>
        <form action={data => {
            const prompt = String(data.get("shortcut") || question).trim()
            data.set("question", prompt)
            setQuestion(prompt)
            setSubmitted(prompt)
            action(data)
        }} className="glass space-y-5 rounded-2xl p-4 sm:p-6">
            <button hidden type="submit" disabled={pending}>Check typed question</button>
            <div className="grid gap-2 sm:grid-cols-3">
                {shortcuts.map(({ label, question, icon: Icon }) => (
                    <button type="submit" key={label} name="shortcut" value={question} formNoValidate disabled={pending}
                        className="flex items-center gap-3 rounded-xl border bg-card/80 p-3 text-left text-sm font-medium hover:bg-accent disabled:opacity-60 sm:flex-col sm:items-start">
                        <Icon size={19} className="text-primary" />{label}
                    </button>
                ))}
            </div>
            <div className="space-y-2">
                <label htmlFor="question" className="text-sm font-medium">Question</label>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <Input id="question" name="question" value={question} onChange={e => setQuestion(e.target.value)}
                        readOnly={pending} maxLength={150} required pattern=".*\S.*" placeholder="Balance for Anya" className="h-11" />
                    <Button type="submit" disabled={pending} className="h-11">{pending ? "Checking…" : "Check records"}</Button>
                </div>
                <p className="text-xs leading-5 text-muted-foreground">Try “progress for Anya”, “reminder for Anya” or “classes today”. Use a name from your roster. Dates follow India time.</p>
            </div>
        </form>
        <section aria-live="polite" aria-busy={pending} className="space-y-3">
            {!pending && submitted && <h2 className="break-words text-lg font-semibold">{submitted}</h2>}
            {!pending && answers.map((a,i) => <article key={i} className="space-y-2 break-words rounded-xl border bg-card p-4">
                <p>{a.text}</p>{a.href && <Link href={a.href} className="inline-flex items-center gap-1 text-sm font-medium text-primary underline underline-offset-4">
                    Check original record <ArrowUpRight size={14} />
                </Link>}
            </article>)}
        </section>
    </div>
}
