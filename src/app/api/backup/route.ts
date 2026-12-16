import { hasSessions, originalMark } from "@/lib/session-schema"
import { auth } from "@/auth"
import { getCourses } from "@/lib/courses"
import { getWorkspace } from "@/lib/workspace"
import { prisma } from "@/lib/prisma"

export async function GET() {
    const session = await auth()
    if (!session?.user?.id) return new Response("Unauthorized", { status: 401 })

    const sessions = await hasSessions()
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
                    attendance: sessions ? true : { select: originalMark },
                    payments: true
                }
            }
        }
    })

    if (!backupData) {
        return new Response("No data found", { status: 404 })
    }

    const [workspace, courses, lessons] = await Promise.all([getWorkspace(), getCourses(),
        sessions ? prisma.lesson.findMany({ where: { teacherId: session.user.id } }) : null])
    const json = JSON.stringify({ ...backupData, workspace, courses, lessons }, null, 2)

    return new Response(json, {
        headers: {
            "Cache-Control": "private, no-store",
            "Content-Type": "application/json",
            "Content-Disposition": `attachment; filename="backup-${new Date().toISOString()}.json"`,
        },
    })
}
