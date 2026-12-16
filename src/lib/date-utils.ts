
import { localDay } from "@/lib/session-days"

/**
 * Shared date normalization utilities for both Client and Server components
 */
export const dateUtils = {
    startOfDay(date: Date) {
        const d = new Date(date)
        d.setHours(0, 0, 0, 0)
        return d
    },
    endOfDay(date: Date) {
        const d = new Date(date)
        d.setHours(23, 59, 59, 999)
        return d
    },
    getStudentProgress(presentsCount: number, quota: number, paidCycles: number = 0) {
        const q = quota || 12
        const totalPaidClasses = paidCycles * q

        // Classes beyond what has been paid for
        const remainingClasses = presentsCount - totalPaidClasses

        // Keep over-quota counts visible until a payment covers the cycle.
        const isPaid = remainingClasses < q

        return {
            remainingClasses,
            quota: q,
            isPaid,
            displayCount: isPaid ? (remainingClasses % q + q) % q : remainingClasses,
            progressValue: isPaid ? remainingClasses % q : remainingClasses,
        }
    }
}

export function reportPeriod(month?: string, year?: string, now = new Date()) {
    const [indiaYear, indiaMonth] = localDay("Asia/Kolkata", now).split("-").map(Number)
    return {
        currentMonth: month && /^(?:[0-9]|1[01])$/.test(month) ? Number(month) : indiaMonth - 1,
        currentYear: year && /^[1-9][0-9]{3}$/.test(year) ? Number(year) : indiaYear,
    }
}
