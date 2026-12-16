import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { signOut } from "next-auth/react"
import { signOutWithRolls } from "@/lib/roll-queue"

vi.mock("next-auth/react", () => ({
    getSession: vi.fn(async () => ({ user: { id: "a" } })),
    signOut: vi.fn(async () => ({ url: "/login" })),
}))

const mine = "teacherpro:roll:a:class"
const other = "teacherpro:roll:ab:class"

beforeEach(() => {
    localStorage.setItem(mine, "original")
    localStorage.setItem(other, "another teacher")
    vi.stubGlobal("confirm", vi.fn(() => true))
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(null)))
})

afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
    localStorage.clear()
})

it("only discards confirmed edits for the current teacher", async () => {
    expect(await signOutWithRolls()).toBe(true)
    expect(localStorage.getItem(mine)).toBeNull()
    expect(localStorage.getItem(other)).toBe("another teacher")
})

it("does not prompt about other teachers", async () => {
    localStorage.removeItem(mine)
    expect(await signOutWithRolls()).toBe(true)
    expect(confirm).not.toHaveBeenCalled()
    expect(localStorage.getItem(other)).toBe("another teacher")
})

it("allows the teacher to cancel without losing work", async () => {
    vi.mocked(confirm).mockReturnValue(false)
    expect(await signOutWithRolls()).toBe(false)
    expect(signOut).not.toHaveBeenCalled()
    expect(localStorage.getItem(mine)).toBe("original")
})

it("preserves edits if logout fails or the session remains active", async () => {
    vi.mocked(signOut).mockRejectedValueOnce(new Error("offline"))
    await expect(signOutWithRolls()).rejects.toThrow("offline")
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ user: { id: "a" } }))
    await expect(signOutWithRolls()).rejects.toThrow("unconfirmed")
    expect(localStorage.getItem(mine)).toBe("original")
})

it("retains an edit made in a second tab during sign-out", async () => {
    vi.mocked(fetch).mockImplementationOnce(async () => {
        localStorage.setItem(mine, "new")
        return Response.json(null)
    })
    await signOutWithRolls()
    expect(localStorage.getItem(mine)).toBe("new")
})

it("allows sign-out when storage is disabled", async () => {
    vi.stubGlobal("localStorage", undefined)
    expect(await signOutWithRolls()).toBe(true)
    expect(signOut).toHaveBeenCalledOnce()
})
