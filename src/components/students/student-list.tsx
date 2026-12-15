
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Phone, Calendar, BookOpen } from "lucide-react"
import { getStudents } from "@/lib/actions/student"
import { WhatsAppButton } from "./whatsapp-button"

interface Student {
    id: string
    name: string
    isActive: boolean
    parentName?: string | null
    phone?: string | null
    schedules: { day: string }[]
}

const DAY_SHORT: Record<string, string> = {
    MON: 'Mo', TUE: 'Tu', WED: 'We', THU: 'Th', FRI: 'Fr', SAT: 'Sa', SUN: 'Su'
}

export async function StudentList({ query, sort }: { query?: string; sort?: string }) {
    const students = await getStudents(query, sort) as unknown as Student[]

    if (students.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                    <BookOpen className="h-7 w-7 text-primary/60" />
                </div>
                <h3 className="text-lg font-semibold mb-1">No students found</h3>
                <p className="text-muted-foreground text-sm mb-5">Start building your student list.</p>
                <Link
                    href="/students/new"
                    className="studio-action"
                >
                    Add student
                </Link>
            </div>
        )
    }

    return (
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {students.map((student) => {
                const scheduleDaysArr = student.schedules.map(s => s.day)

                return (
                    <div key={student.id} className="relative">
                        <div className="rounded-2xl p-4 border border-border bg-card group cursor-pointer transition-all">

                            {/* Header */}
                            <div className="flex items-start justify-between gap-2 mb-3">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="initial">
                                        {student.name[0]}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                                            {student.name}
                                        </h3>
                                        {student.parentName && (
                                            <p className="text-xs text-muted-foreground truncate">{student.parentName}</p>
                                        )}
                                    </div>
                                </div>

                                <Badge
                                    className="text-xs font-medium"
                                    variant={student.isActive ? "outline" : "secondary"}
                                >
                                    {student.isActive ? "Active" : "Inactive"}
                                </Badge>
                            </div>

                            {/* Details */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
                                        <Phone className="h-3 w-3 shrink-0 opacity-60" />
                                        <span className="text-xs truncate">{student.phone || "No phone"}</span>
                                    </div>
                                    {student.phone && (
                                        <div className="relative z-10 shrink-0">
                                            <WhatsAppButton phone={student.phone} />
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-1.5">
                                    <Calendar className="h-3 w-3 shrink-0 text-muted-foreground" />
                                    <div className="flex gap-1 flex-wrap">
                                        {scheduleDaysArr.length > 0 ? scheduleDaysArr.map(day => (
                                            <span
                                                key={day}
                                                className="text-xs font-medium px-1.5 py-0.5 rounded-md text-foreground bg-muted border border-border"
                                            >
                                                {DAY_SHORT[day] || day}
                                            </span>
                                        )) : (
                                            <span className="text-xs text-muted-foreground">No schedule</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-border/50 flex items-center justify-between">
                                <Link href={`/students/${student.id}`} aria-label={`View profile for ${student.name}`} className="text-xs text-muted-foreground after:absolute after:inset-0" prefetch={false}>View profile</Link>
                                <span className="text-primary/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all text-sm">→</span>
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
