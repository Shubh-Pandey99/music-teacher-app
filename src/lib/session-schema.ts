import { cache } from "react"
import { prisma } from "@/lib/prisma"

// Request-scoped so a warm process can see the migration on the next request.
// Refuse partial schemas instead of exporting ambiguous attendance records.
export const hasSessions = cache(async () => {
    const [schema] = await prisma.$queryRaw<{ lessons: boolean; keys: boolean }[]>`
        SELECT to_regclass('"Lesson"') IS NOT NULL AS lessons,
               EXISTS (SELECT FROM pg_attribute
                       WHERE attrelid = '"Attendance"'::regclass
                       AND attname = 'sessionKey' AND NOT attisdropped) AS keys
    `
    if (schema.lessons !== schema.keys) throw new Error("Incomplete session migration")
    return schema.keys
})

export const originalMark = {
    id: true, studentId: true, date: true, status: true,
    note: true, isExtra: true, extraFee: true,
} as const
