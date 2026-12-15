import { Prisma } from "@prisma/client"
import { getAuthorizedSession } from "@/lib/action-utils"
import { prisma } from "@/lib/prisma"

export async function getWorkspace() {
    const { user } = await getAuthorizedSession()
    try {
        return await prisma.workspace.findUnique({
            where: { teacherId: user.id },
            select: { name: true, defaultFee: true, defaultQuota: true },
        })
    } catch (error) {
        // An older database can still serve the roster before the additive migration.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021") {
            return undefined
        }
        throw error
    }
}
