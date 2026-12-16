import { beforeEach, describe, expect, it, vi } from "vitest"
import { updateCourses } from "@/lib/actions/courses"
import { getCourses } from "@/lib/courses"
import { prisma } from "@/lib/prisma"

vi.mock("@/lib/action-utils", () => ({
    getAuthorizedSession: async () => ({ user: { id: "owner" } }),
}))
vi.mock("@/lib/prisma", () => ({
    prisma: {
        $queryRaw: vi.fn(async () => [{ courses: true }]),
        course: { findMany: vi.fn(), create: vi.fn() },
        classGroup: { create: vi.fn() },
        enrolment: { createMany: vi.fn(), deleteMany: vi.fn() },
    },
}))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))

function submit(operation: string, fields: Record<string, string>) {
    const form = new FormData()
    form.set("operation", operation)
    form.set("teacherId", "other")
    for (const [key, value] of Object.entries(fields)) form.set(key, value)
    return updateCourses("", form)
}

describe("course ownership", () => {
    beforeEach(() => vi.clearAllMocks())

    it("scopes reads and nested group creation to the signed-in teacher", async () => {
        await getCourses()
        expect(prisma.course.findMany).toHaveBeenCalledWith(expect.objectContaining({
            where: { teacherId: "owner" },
        }))
        await submit("course", { subject: " Maths ", course: "Algebra", group: "AM" })
        expect(prisma.course.create).toHaveBeenCalledWith({
            data: { teacherId: "owner", subject: "Maths", name: "Algebra", groups: { create: { name: "AM" } } },
        })
        await submit("group", { courseId: "course", group: "PM" })
        expect(prisma.classGroup.create).toHaveBeenCalledWith({
            data: { teacherId: "owner", courseId: "course", name: "PM" },
        })
    })

    it("ignores repeated enrolments and removes only the selected membership", async () => {
        const ids = { studentId: "one", groupId: "am" }
        const membership = { ...ids, teacherId: "owner" }
        await submit("enrol", ids)
        expect(prisma.enrolment.createMany).toHaveBeenCalledWith({
            data: [membership], skipDuplicates: true,
        })
        await submit("remove", ids)
        expect(prisma.enrolment.deleteMany).toHaveBeenCalledWith({ where: membership })
    })

    it("rejects empty names and incomplete removals", async () => {
        expect(await submit("group", { group: " ", courseId: "course" })).toBeTruthy()
        expect(await submit("remove", { studentId: "one" })).toBeTruthy()
        expect(prisma.classGroup.create).not.toHaveBeenCalled()
        expect(prisma.enrolment.deleteMany).not.toHaveBeenCalled()
    })
})

it("skips unavailable courses tables during a signed-in reload", async () => {
    vi.clearAllMocks()
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([{ courses: false }])
    expect(await getCourses()).toBe(null)
    expect(prisma.course.findMany).not.toHaveBeenCalled()
})
