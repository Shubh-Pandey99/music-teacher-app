import { hasSessions } from "@/lib/session-schema"
import { auth } from "@/auth"
import { changeLesson } from "@/lib/lessons"
import { refreshClassViews } from "@/lib/action-utils"

export async function POST(request: Request) {
    const session = await auth()
    if (!session?.user?.id) return new Response("Sign in again.", { status: 401 })
    if (request.headers.get("X-TeacherPro") !== session.user.id)
        return new Response("Account changed. Reload before saving.", { status: 403 })
    if (!await hasSessions()) return new Response("Group sessions require the database update.", { status: 503 })
    const error = await changeLesson(session.user.id, await request.formData())
    if (error) return new Response(error, { status: 409 })
    refreshClassViews()
    return new Response(null, { status: 204 })
}
