import { capabilities } from "@/lib/session-schema"
import { getAuthorizedSession } from "@/lib/action-utils"
import { prisma } from "@/lib/prisma"

export async function getCourses() {
    const { user } = await getAuthorizedSession()
    if (!(await capabilities()).courses) return null
    return await prisma.course.findMany({
        where: { teacherId: user.id },
        orderBy: [{ subject: "asc" }, { name: "asc" }],
        select: {
            id: true, name: true, subject: true,
            groups: {
                orderBy: { name: "asc" },
                select: {
                    id: true, name: true,
                    enrolments: { select: { studentId: true } },
                },
            },
        },
    })
}
