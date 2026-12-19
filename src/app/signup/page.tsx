"use client"

import { useState } from "react"
import { AccountPanel } from "@/components/auth/account-panel"
import { signup } from "@/lib/actions/auth"

export default function SignupPage() {
    const [error, setError] = useState("")

    async function register(data: FormData) {
        setError("")
        try {
            const result = await signup(data)
            if (!result.success) {
                setError(result.error)
                return
            }
            // Mount a fresh login document instead of transitioning the pending signup form.
            window.location.replace("/login")
        } catch {
            setError("Could not create your account. Please try again.")
        }
    }

    return <AccountPanel action={register} error={error} signup />
}
