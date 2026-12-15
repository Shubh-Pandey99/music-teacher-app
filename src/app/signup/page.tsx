"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { AccountPanel } from "@/components/auth/account-panel"
import { signup } from "@/lib/actions/auth"

export default function SignupPage() {
    const [error, setError] = useState("")
    const router = useRouter()

    async function register(data: FormData) {
        setError("")
        try {
            const result = await signup(data)
            if (!result.success) {
                setError(result.error)
                return
            }
            toast.success("Account created. Sign in to open your workspace.")
            router.replace("/login")
        } catch {
            setError("Could not create your account. Please try again.")
        }
    }

    return <AccountPanel action={register} error={error} signup />
}
