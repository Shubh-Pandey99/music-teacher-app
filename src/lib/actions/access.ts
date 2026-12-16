"use server"

import { createHash, randomBytes } from "node:crypto"
import { redirect } from "next/navigation"
import { z } from "zod"
import { getAuthorizedSession } from "@/lib/action-utils"
import { prisma } from "@/lib/prisma"

const digest = (code: string) => createHash("sha256").update(code).digest("hex")

export async function invite(_: string, form: FormData) {
    const { user } = await getAuthorizedSession()
    const role = z.enum(["STAFF","GUARDIAN","STUDENT"]).parse(form.get("role"))
    const studentId = role === "STAFF" ? null : String(form.get("studentId") ?? "")
    if (studentId !== null && !await prisma.student.findFirst({ where: { id: studentId, teacherId: user.id } }))
        return "Choose a student for this invitation."
    const code = randomBytes(24).toString("hex")
    await prisma.accessGrant.create({ data: {
        teacherId: user.id, studentId, role, digest: digest(code), expires: new Date(Date.now() + 86400000),
    } })
    return code
}

export async function accept(form: FormData) {
    const { user } = await getAuthorizedSession()
    const code = String(form.get("code") ?? "").trim()
    const result = await prisma.accessGrant.updateMany({
        where: { digest: digest(code), expires: { gt: new Date() }, accountId: null, teacherId: { not: user.id } },
        data: { digest: null, accountId: user.id },
    })
    redirect(result.count ? "/workspace/access" : "/workspace/access?invalid=1")
}

export async function revoke(id: string) {
    const { user } = await getAuthorizedSession()
    await prisma.accessGrant.deleteMany({ where: { id, teacherId: user.id } })
    redirect("/workspace/access")
}
