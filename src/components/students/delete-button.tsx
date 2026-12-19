"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Archive } from "lucide-react"
import { setStudentActive } from "@/lib/actions/student"
import { toast } from "sonner"

export function StudentStatusButton({ id, active }: { id: string; active: boolean }) {
    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    const handleChange = () => {
        if (active && !confirm("Archive this student? Attendance and financial records will be kept. Restore from this profile to resume classes.")) {
            return
        }

        startTransition(async () => {
            const result = await setStudentActive(id, !active)
            if (result.success) {
                toast.success(active ? "Student archived" : "Student restored")
                router.refresh()
            } else {
                toast.error(result.error || "Failed to delete student")
            }
        })
    }

    return (
        <Button
            variant="outline"
            onClick={handleChange}
            disabled={isPending}
        >
            <Archive className="mr-2 h-4 w-4" />
            {isPending ? "Saving…" : active ? "Archive student" : "Restore student"}
        </Button>
    )
}
