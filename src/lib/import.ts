import { z } from "zod"

export const rowSchema = z.object({
    name: z.string().trim().min(1).max(100),
    phone: z.string().trim().regex(/^(?:\+?\d{7,15})?$/),
    fee: z.string().regex(/^\d{1,7}(?:\.\d{1,2})?$/),
    quota: z.string().regex(/^(?:[1-9]|[12]\d|3[01])$/),
    days: z.string().regex(/^(?:MON|TUE|WED|THU|FRI|SAT|SUN)(?: (?:MON|TUE|WED|THU|FRI|SAT|SUN))*$/),
})
export type Row = z.infer<typeof rowSchema>
export function review(rows: Row[], existing: { name: string; phone: string | null }[]) {
    const key = (r: { name: string; phone: string | null }) =>
        r.name.trim().toLowerCase() + "|" + (r.phone ?? "").replace(/\D/g, "").slice(-10)
    const keys = new Set(existing.map(key))
    return rows.map(row => {
        const result = rowSchema.safeParse(row)
        if (!result.success) return "Check " + result.error.issues.map(i => i.path[0]).join(", ")
        if (keys.has(key(row))) return "Duplicate name and phone"
        keys.add(key(row))
        return ""
    })
}
