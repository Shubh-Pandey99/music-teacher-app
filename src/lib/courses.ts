import { Prisma } from "@prisma/client"
import { getAuthorizedSession } from "@/lib/action-utils"
import { prisma } from "@/lib/prisma"

export async function getCourses() {
    const { user } = await getAuthorizedSession()
    try {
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
    } catch (error) {
        // Keep existing rosters and exports available during the migration window.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021") {
            return null
        }
        throw error
    }
}
