import { auth } from "@/auth"
import { getCourses } from "@/lib/courses"
import { getWorkspace } from "@/lib/workspace"
import { prisma } from "@/lib/prisma"

export async function GET() {
    const session = await auth()
    if (!session?.user?.id) return new Response("Unauthorized", { status: 401 })

    // Fetch all teacher data for backup
    const backupData = await prisma.teacher.findUnique({
        where: { id: session.user.id },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
            students: {
                include: {
                    schedules: true,
                    attendance: true,
                    agreements: true,
                    payments: true
                }
            }
        }
    })

    if (!backupData) {
        return new Response("No data found", { status: 404 })
    }

    const [workspace, courses, lessons] = await Promise.all([getWorkspace(), getCourses(),
        prisma.lesson.findMany({ where: { teacherId: session.user.id }, include: { trial: true } })])
    const page = await prisma.teachingPage.findUnique({ where: { teacherId: session.user.id } })
    const json = JSON.stringify({ ...backupData, workspace, courses, lessons, page }, null, 2)

    return new Response(json, {
        headers: {
            "Cache-Control": "private, no-store",
            "Content-Type": "application/json",
            "Content-Disposition": `attachment; filename="backup-${new Date().toISOString()}.json"`,
        },
    })
}
