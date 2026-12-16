"use client"

import Link from "next/link"
import { useActionState } from "react"
import { ask } from "@/lib/actions/assistant"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function Assistant() {
    const [answers, action, pending] = useActionState(ask, [])
    return <div className="mx-auto max-w-2xl space-y-5">
        <Link href="/dashboard" className="text-sm underline">Dashboard</Link>
        <h1 className="text-3xl font-semibold">Teaching assistant</h1>
        <p>Look up scheduled groups and current balances or draft a message. This read-only pilot uses your records and a fixed set of questions. No messages are sent.</p>
        <form action={action} className="glass space-y-4 rounded-xl p-5">
            <label className="block">Question<Input name="question" maxLength={150} placeholder="Who owes fees?" required /></label>
            <Button disabled={pending}>{pending ? "Checking…" : "Check records"}</Button>
            <p className="text-sm text-muted-foreground">Try “classes tomorrow”, “schedule 2027-01-05”, “dues”, “balance for Anya”, “progress for Anya” or “reminder for Anya”. Use your student’s name. Today follows India time.</p>
        </form>
        <section aria-live="polite" className="space-y-3">
            {answers.map((a,i) => <article key={i} className="space-y-2 break-words rounded-xl border bg-card p-4">
                <p>{a.text}</p>{a.href && <Link href={a.href} className="text-sm underline">Check original record</Link>}
            </article>)}
        </section>
    </div>
}
