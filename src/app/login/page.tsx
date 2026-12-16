"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { AccountPanel } from "@/components/auth/account-panel"
import { loginDestination } from "@/lib/login-destination"

export default function LoginPage() {
    const [error, setError] = useState("")

    async function login(data: FormData) {
        setError("")
        try {
            const destination = loginDestination(new URL(window.location.href))
            const response = await signIn("credentials", {
                email: String(data.get("email")).trim(),
                password: data.get("password"),
                redirect: false,
                redirectTo: destination,
            })
            if (response?.error === "CredentialsSignin") {
                setError("Invalid email or password. Check your details and try again.")
                return
            }
            if (!response?.ok || response.error || !response.url) {
                setError("Sign-in is temporarily unavailable. Please try again later.")
                return
            }
            // Start a fresh request with the new session, clearing any prefetched account data.
            window.location.replace(destination)
        } catch {
            setError("Could not reach the sign-in service. Please try again.")
        }
    }

    return <AccountPanel action={login} error={error} />
}
