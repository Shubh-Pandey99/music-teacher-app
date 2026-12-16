
import { getAttendanceByDate } from "@/lib/actions/attendance"
import { AttendanceView } from "@/components/attendance/attendance-view"
import { Sessions } from "@/components/attendance/sessions"
import { day, localDay } from "@/lib/session-days"

export default async function AttendancePage({
    searchParams,
}: {
    searchParams: Promise<{ date?: string }>
}) {
    const { date: dateParam } = await searchParams
    const dateStr = day.safeParse(dateParam).data ?? localDay()
    const date = new Date(dateStr)

    const result = await getAttendanceByDate(date)

    if (!result.success) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center space-y-3">
                    <h2 className="text-lg font-medium text-foreground">Failed to load</h2>
                    <p className="text-muted-foreground text-sm">{result.error || "Failed to load attendance list."}</p>
                </div>
            </div>
        )
    }

    const { students, attendance, monthlyCounts } = result

    return (
        <div className="space-y-6 pb-24 max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-semibold tracking-tight text-foreground">
                        Attendance
                    </h1>
                </div>
                <p className="text-muted-foreground font-medium">Daily roll call & class tracking</p>
            </div>

            {result.sessions && <Sessions day={dateStr} />}
            <AttendanceView
                students={students}
                attendance={attendance}
                monthlyCounts={monthlyCounts}
                date={dateStr}
            />
        </div>
    )
}
