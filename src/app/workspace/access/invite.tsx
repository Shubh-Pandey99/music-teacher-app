"use client"

import { useActionState } from "react"
import Link from "next/link"
import { invite } from "@/lib/actions/access"
import { Button } from "@/components/ui/button"

export function Invite({ students }: { students: { id: string; name: string }[] }) {
    const [result, action, pending] = useActionState(invite, "")
    return <form action={action} className="space-y-3">
        <p>Staff can view your group schedule. Students and guardians can view one learner’s classes, attendance totals and receipts.</p>
        <select name="role" aria-label="Access level" className="w-full rounded-md border bg-card p-2">
            <option value="STAFF">Staff · schedule only</option>
            <option value="STUDENT">Student</option>
            <option value="GUARDIAN">Guardian</option>
        </select>
        <select name="studentId" aria-label="Linked learner" className="w-full rounded-md border bg-card p-2">
            <option value="">Choose a learner for student or guardian access</option>
            {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <Button disabled={pending}>Create invitation</Button>
        {result && (result.length !== 48 ? <p role="alert">{result}</p> : <div className="space-y-2">
            <p>Share privately. The first other signed-in account to enter this code gets access. It expires in 24 hours if unused.</p>
            <code className="block break-all">{result}</code>
            <Link className="underline" href="/workspace/access" prefetch={false} onClick={event => {
                event.preventDefault()
                location.reload()
            }}>Hide code and refresh invitations</Link>
        </div>)}
    </form>
}
