"use client"

import { useState } from "react"
import { type Row, review } from "@/lib/import"
import { importRoster } from "@/lib/actions/import"
import { Button } from "@/components/ui/button"

export function RosterImport({ existing }: { existing: { name: string; phone: string | null }[] }) {
    const [rows, setRows] = useState<Row[]>([])
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)
    const issues = review(rows, existing)
    async function preview(file?: File) {
        setRows([])
        setError("")
        if (!file) return
        setBusy(true)
        try {
            if (file.size > 1024 * 1024) throw new Error()
            const matrix: unknown[][] = file.name.toLowerCase().endsWith(".xlsx")
                ? await (await import("read-excel-file/browser")).readSheet(file, 1)
                : (await import("csv-parse/browser/esm/sync")).parse(await file.text(), { bom: true, skip_empty_lines: true })
            const [header,...data] = matrix.map(row => row.map(v => String(v ?? "").trim()))
            if (header.join(",").toLowerCase() !== "name,phone,fee,quota,days" || !data.length ||
                data.length > 200 || data.some(r => r.length !== 5)) throw new Error()
            setRows(data.map(([name, phone, fee, quota, days]) => ({ name, phone, fee, quota, days: days.toUpperCase() })))
        } catch {
            setError("Use the five sample columns, 1–200 rows and a file under 1 MB.")
        } finally { setBusy(false) }
    }
    return <section className="glass space-y-4 rounded-xl p-4">
        <input type="file" disabled={busy} aria-label="Roster file" accept=".csv,.xlsx" className="max-w-full" onChange={e => preview(e.target.files?.[0])} />
        {rows.map((r,i) => <p key={i} className="break-words border-t pt-2 text-sm">
            {i + 2} · {r.name} · {r.phone} · ₹{r.fee} / {r.quota} · {r.days}
            {issues[i] && <strong className="block text-destructive">{issues[i]}</strong>}
        </p>)}
        {error && <p role="alert">{error}</p>}
        {!!rows.length && <Button disabled={busy || issues.some(Boolean)} onClick={async () => {
            setBusy(true)
            try {
                const message = await importRoster(rows)
                if (message) setError(message)
                else location.assign("/students")
            } catch { setError("Connection lost. Check the roster before retrying.") }
            finally { setBusy(false) }
        }}>Import {rows.length} students</Button>}
    </section>
}
