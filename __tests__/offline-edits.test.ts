import { afterEach, expect, it, vi } from "vitest"
import { removeUnchangedRoll, rollSummary, storeRoll } from "@/lib/roll-queue"

function roll(revision: string, status: string) {
    const form = new FormData()
    form.set("id", "class")
    form.set("revision", revision)
    form.set("mark:learner", status)
    return form
}

const key = "teacherpro:roll:owner:class"
afterEach(() => {
    localStorage.clear()
    vi.unstubAllGlobals()
})

it("protects pending edits across revision changes and stale discard actions", () => {
    expect(storeRoll("owner", roll("3", "PRESENT"))).toBe(true)
    const original = localStorage.getItem(key)!
    expect(storeRoll("owner", roll("2", "ABSENT"))).toBe(false)
    expect(localStorage.getItem(key)).toBe(original)
    vi.stubGlobal("confirm", () => false)
    expect(storeRoll("owner", roll("3", "ABSENT"))).toBe(false)
    vi.stubGlobal("confirm", () => true)
    expect(storeRoll("owner", roll("3", "ABSENT"))).toBe(true)
    expect(removeUnchangedRoll(key, original)).toBe(false)
    expect(rollSummary(localStorage.getItem(key)!)).toBe("0 present · 1 absent · 0 unmarked")
})

it("keeps concurrent changes when a confirmation is open", () => {
    storeRoll("owner", roll("1", ""))
    vi.stubGlobal("confirm", () => {
        localStorage.setItem(key, "other tab")
        return true
    })
    expect(storeRoll("owner", roll("1", "PRESENT"))).toBe(false)
    expect(localStorage.getItem(key)).toBe("other tab")
    expect(rollSummary("other tab")).toBe("Marks unavailable")
})
