import { z } from "zod"

export const day = z.iso.date().refine(s => s >= "1900-01-01" && s < "9999-01-01")
export const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
export const zone = z.string().refine(value => Intl.supportedValuesOf("timeZone").includes(value) ||
    ["UTC", "Asia/Kolkata"].includes(value))

export function localDay(timeZone = "Asia/Kolkata", instant = new Date()) {
    return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(instant)
}

// A lesson day is a calendar label. Keep weekly start times stable across DST.
export function weekly(first: string, count: number) {
    const date = new Date(day.parse(first))
    return Array.from({ length: z.number().int().min(1).max(52).parse(count) }, () => {
        const result = date.toISOString().slice(0, 10)
        date.setUTCDate(date.getUTCDate() + 7)
        return result
    })
}
