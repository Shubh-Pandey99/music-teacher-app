"use server"

import { Prisma } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { getAuthorizedSession } from "@/lib/action-utils"
import { prisma } from "@/lib/prisma"

const label = z.string().trim().min(1).max(80)
const id = z.string().min(1).max(100)
const change = z.discriminatedUnion("operation", [
    z.object({ operation: z.literal("course"), subject: label, course: label, group: label }),
    z.object({ operation: z.literal("group"), courseId: id, group: label }),
    z.object({ operation: z.literal("enrol"), groupId: id, studentId: id }),
    z.object({ operation: z.literal("remove"), groupId: id, studentId: id }),
])

export async function updateCourses(_: string, form: FormData) {
    const { user } = await getAuthorizedSession()
    const teacherId = user.id
    const parsed = change.safeParse(Object.fromEntries(form))
    if (!parsed.success) return "Complete all fields using up to 80 characters per name."

    const data = parsed.data
    try {
        if (data.operation === "course") {
            await prisma.course.create({
                data: {
                    teacherId, subject: data.subject, name: data.course,
                    groups: { create: { name: data.group } },
                },
            })
        } else if (data.operation === "group") {
            await prisma.classGroup.create({
                data: { teacherId, courseId: data.courseId, name: data.group },
            })
        } else {
            const membership = { teacherId, groupId: data.groupId, studentId: data.studentId }
            if (data.operation === "remove") {
                await prisma.enrolment.deleteMany({ where: membership })
            } else {
                await prisma.enrolment.createMany({ data: [membership], skipDuplicates: true })
            }
        }
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === "P2002") return "That name is already in use here."
            if (error.code === "P2003") return "This course, group or student is unavailable."
        }
        return "Could not save changes. Refresh and try again."
    }
    revalidatePath("/students")
    revalidatePath("/students/groups")
    return ""
}
