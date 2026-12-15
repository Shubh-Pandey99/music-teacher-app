import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"

if (process.env.GITHUB_EVENT_NAME === "pull_request") {
    const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"))
    if (!/#12\b/.test(event.pull_request.body ?? "")) {
        throw new Error("Link the roadmap with Tracks #12 in the PR description.")
    }
}

const base = process.argv[2] ?? "origin/main"
const changed = execFileSync("git", [
    "diff", "--name-only", "--diff-filter=A", "--no-renames", "-z",
    base + "...HEAD", "--", "docs/progress/",
], { encoding: "utf8" })
const notes = changed.split("\0").filter(file => /^docs\/progress\/[\w-]+\.md$/.test(file))

if (notes.length !== 1) {
    throw new Error("Add one new docs/progress/<task>.md handoff for this PR. See AGENTS.md.")
}

const note = readFileSync(notes[0], "utf8")
for (const heading of ["Scope", "Verification", "Release", "Next"]) {
    const section = note.split(/^## /m).find(part => part.startsWith(heading + "\n"))
    if (!section?.slice(heading.length).trim()) {
        throw new Error(notes[0] + " needs a populated ## " + heading + " section.")
    }
}
console.log("Handoff verified:", notes[0])
