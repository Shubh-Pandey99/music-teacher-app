import { capabilities } from "@/lib/session-schema"
import { getAuthorizedSession } from "@/lib/action-utils"
import { prisma } from "@/lib/prisma"

export async function getWorkspace() {
    const { user } = await getAuthorizedSession()
    if (!(await capabilities()).workspace) return undefined
    return await prisma.workspace.findUnique({
        where: { teacherId: user.id },
        select: { name: true, defaultFee: true, defaultQuota: true },
    })
}
