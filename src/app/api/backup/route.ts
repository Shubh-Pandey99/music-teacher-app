import { auth } from "@/auth"
import { getCourses } from "@/lib/courses"
import { getWorkspace } from "@/lib/workspace"
import { capabilities, billingRelations, originalMark } from "@/lib/session-schema"
import { prisma } from "@/lib/prisma"

export async function GET() {
    const session = await auth()
    if (!session?.user?.id) return new Response("Unauthorized", { status: 401 })

    const { keys, portals, undo } = await capabilities()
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
                    attendance: keys ? true : { select: originalMark },
                    ...await billingRelations()
                }
            }
        }
    })

    if (!backupData) {
        return new Response("No data found", { status: 404 })
    }

    const [workspace, courses, lessons] = await Promise.all([getWorkspace(), getCourses(),
        keys ? prisma.lesson.findMany({ where: { teacherId: session.user.id }, omit: { priorRoll: !undo }, include: { trial: portals } }) : null])
    const page = portals ? await prisma.teachingPage.findUnique({ where: { teacherId: session.user.id } }) : null
    const json = JSON.stringify({ ...backupData, workspace, courses, lessons, page }, null, 2)

    return new Response(json, {
        headers: {
            "Cache-Control": "private, no-store",
            "Content-Type": "application/json",
            "Content-Disposition": `attachment; filename="backup-${new Date().toISOString()}.json"`,
        },
    })
}
