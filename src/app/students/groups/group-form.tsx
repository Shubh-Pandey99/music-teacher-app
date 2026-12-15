"use client"

import { useActionState } from "react"
import { updateCourses } from "@/lib/actions/courses"
import { Button } from "@/components/ui/button"

type Props = {
    children: React.ReactNode
    label: string
    operation: "course" | "group" | "enrol" | "remove"
}

export function GroupForm({ children, label, operation }: Props) {
    const [error, action, pending] = useActionState(updateCourses, "")
    const remove = operation === "remove"
    return (
        <form action={action} className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="operation" value={operation} />
            {children}
            <Button disabled={pending} variant={remove ? "ghost" : "default"} aria-label={label}>
                {pending ? "Saving…" : remove ? "Remove" : label}
            </Button>
            {error && <p role="alert" className="basis-full text-sm text-destructive">{error}</p>}
        </form>
    )
}
