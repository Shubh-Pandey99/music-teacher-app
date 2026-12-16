
import { StudentListHeader } from "@/components/students/student-list-header"
import { StudentList } from "@/components/students/student-list"
import Link from "next/link"
import { getCourses } from "@/lib/courses"
import { Suspense } from "react"

export default async function StudentsPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string; sort?: string; group?: string }>
}) {
    const { q, sort, group } = await searchParams
    const courses = await getCourses()
    const groups = courses?.flatMap(course => course.groups.map(item => ({
        id: item.id,
        name: [course.subject, course.name, item.name].join(" · "),
    })))
    const activeGroup = groups && (group === "unassigned" || groups.some(item => item.id === group))
        ? group : undefined
    return (
        <div className="space-y-6 pb-24 max-w-7xl mx-auto">
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground">
                        Students
                    </h1>
                </div>
                <Link href="/students/import" className="w-fit text-sm underline">Import students</Link>
                {courses && (
                    <Link href="/students/groups" className="w-fit text-sm underline underline-offset-4">Manage courses and groups</Link>
                )}
            </div>

            <Suspense fallback={null}>
                <StudentListHeader groups={groups} />
            </Suspense>

            <Suspense fallback={
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className="rounded-2xl p-5 animate-pulse bg-card border border-border"
                            style={{ height: '140px' }}
                        />
                    ))}
                </div>
            }>
                <StudentList query={q} sort={sort} group={activeGroup} />
            </Suspense>
        </div>
    )
}
