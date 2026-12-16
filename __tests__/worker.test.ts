// @vitest-environment node
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import { expect, it, vi } from "vitest"

function worker() {
    const fetch = vi.fn().mockRejectedValue(new Error("offline"))
    const respondWith = vi.fn()
    const addEventListener = vi.fn()
    runInNewContext(readFileSync("public/worker.js", "utf8"), { self: { addEventListener }, fetch, Response })
    const navigate = addEventListener.mock.calls[0][1]
    return { fetch, respondWith, navigate }
}

it("retries the original navigation without embedding private links in the offline page", async () => {
    const { navigate, respondWith } = worker()
    const url = "https://example.invalid/attendance?date=2026-01-05&group=private"
    navigate({ request: { method: "GET", mode: "navigate", url }, respondWith })
    const page = await respondWith.mock.calls[0][0]
    const html = await page.text()
    expect(page.headers.get("cache-control")).toBe("no-store")
    expect(html).not.toContain("private")
    expect(html).toContain('href=""')
    expect(new URL("", url).href).toBe(url)
})

it("leaves writes and background requests to the application", () => {
    const { navigate, respondWith, fetch } = worker()
    navigate({ request: { method: "POST", mode: "navigate" }, respondWith })
    navigate({ request: { method: "GET", mode: "cors" }, respondWith })
    expect(fetch).not.toHaveBeenCalled()
    expect(respondWith).not.toHaveBeenCalled()
})
