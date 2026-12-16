import { getSession, signOut } from "next-auth/react"

export const rollPrefix = (owner: string) => "teacherpro:roll:" + owner + ":"

export function pendingKeys(owner: string) {
    return Object.keys(localStorage).filter(key => key.startsWith(rollPrefix(owner)))
}

function snapshot(owner: string) {
    try {
        return pendingKeys(owner).map(key => [key, localStorage.getItem(key)] as const)
    } catch {
        // Disabled browser storage must not prevent sign-out.
        return []
    }
}

export async function signOutWithRolls() {
    const session = await getSession({ broadcast: false })
    const owner = session?.user?.id
    const pending = owner ? snapshot(owner) : []
    if (pending.length && !confirm("Discard your unsynced group rolls on this device and sign out?")) return false

    // Keep queued work if the request fails or the session is still active.
    const result = await signOut({ redirect: false, redirectTo: "/login" })
    if (!result?.url) throw new Error("Sign-out failed")
    if (pending.length) {
        const response = await fetch("/api/auth/session", { cache: "no-store" })
        if (!response.ok || await response.json() !== null) throw new Error("Sign-out unconfirmed")
        try {
            for (const [key, value] of pending) {
                // A second tab may have saved a newer edit during sign-out.
                if (localStorage.getItem(key) === value) localStorage.removeItem(key)
            }
        } catch {
            // Storage access changed. Leave the signed-out page even if cleanup failed.
        }
    }
    return true
}

export function storeRoll(owner: string, form: FormData) {
    const key = rollPrefix(owner) + form.get("id")
    const raw = JSON.stringify(Object.fromEntries(form))
    const previous = localStorage.getItem(key)
    if (previous && previous !== raw) {
        if (JSON.parse(previous).revision !== form.get("revision")) return false
        if (!confirm("Replace your earlier unsynced marks for this session?")) return false
        if (localStorage.getItem(key) !== previous) return false
    }
    localStorage.setItem(key, raw)
    return true
}

export function removeUnchangedRoll(key: string, raw: string) {
    if (localStorage.getItem(key) !== raw) return false
    localStorage.removeItem(key)
    return true
}

export function rollSummary(raw: string) {
    try {
        const marks = Object.entries(JSON.parse(raw)).filter(([field]) => field.startsWith("mark:"))
        if (marks.length) {
            const present = marks.filter(([, mark]) => mark === "PRESENT").length
            const absent = marks.filter(([, mark]) => mark === "ABSENT").length
            return `${present} present · ${absent} absent · ${marks.length - present - absent} unmarked`
        }
    } catch {
        // Keep damaged records visible so the teacher can decide whether to discard them.
    }
    return "Marks unavailable"
}
