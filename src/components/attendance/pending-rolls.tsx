"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

import { pendingKeys, rollPrefix } from "@/lib/roll-queue"

const change = "roll-queued"

export function queueRoll(owner: string, form: FormData) {
    const key = rollPrefix(owner) + form.get("id")
    localStorage.setItem(key, JSON.stringify(Object.fromEntries(form)))
    window.dispatchEvent(new Event(change))
}

export function PendingRolls({ owner }: { owner: string }) {
    const [keys,setKeys] = useState<string[]>([])
    const [message,setMessage] = useState("")
    const [busy,setBusy] = useState(false)
    useEffect(() => {
        const read = () => {
            try { setKeys(pendingKeys(owner)) }
            catch { setKeys([]) }
        }
        read()
        window.addEventListener(change, read)
        window.addEventListener("storage", read)
        return () => {
            window.removeEventListener(change, read)
            window.removeEventListener("storage", read)
        }
    }, [owner])
    async function sync(key: string) {
        setBusy(true)
        try {
            const raw = localStorage.getItem(key)
            if (!raw) return
            const form = new FormData()
            for (const [field,value] of Object.entries(JSON.parse(raw))) form.set(field,String(value))
            const res = await fetch("/api/lessons", { method: "POST", body: form, headers: { "X-TeacherPro": owner } })
            if (res.status !== 204) setMessage("Check your sign-in and current roll. A changed roll cannot be overwritten. Review before discarding.")
            else {
                if (localStorage.getItem(key) === raw) localStorage.removeItem(key)
                location.reload()
            }
        } catch { setMessage("Could not sync. Check your connection and device storage.") }
        finally { setBusy(false) }
    }
    if (!keys.length) return null
    return <section className="space-y-2 rounded-xl border p-4 text-sm" aria-live="polite">
        <h2 className="font-semibold">{keys.length} pending group rolls on this device</h2>
        {keys.map(k => <div key={k} className="flex flex-wrap items-center gap-2">
            <span>Session {k.slice(-8)}</span>
            <Button disabled={busy} onClick={() => sync(k)}>Sync</Button>
            <Button disabled={busy} variant="outline" onClick={() => {
                if (confirm("Discard this unsynced roll?")) {
                    try {
                        localStorage.removeItem(k)
                        window.dispatchEvent(new Event(change))
                    } catch { setMessage("Could not discard this roll. Check device storage.") }
                }
            }}>Discard</Button>
        </div>)}
        <p>{message}</p>
    </section>
}
