"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { AccountPanel } from "@/components/auth/account-panel"

export default function LoginPage() {
    const [error, setError] = useState("")
    const router = useRouter()

    async function login(data: FormData) {
        setError("")
        try {
            const response = await signIn("credentials", {
                email: String(data.get("email")).trim(),
                password: data.get("password"),
                redirect: false,
                redirectTo: "/dashboard",
            })
            if (response?.error === "CredentialsSignin") {
                setError("Invalid email or password. Check your details and try again.")
                return
            }
            if (!response?.ok || response.error || !response.url) {
                setError("Sign-in is temporarily unavailable. Please try again later.")
                return
            }
            router.replace("/dashboard")
            router.refresh()
        } catch {
            setError("Could not reach the sign-in service. Please try again.")
        }
    }

    return <AccountPanel action={login} error={error} />
}
