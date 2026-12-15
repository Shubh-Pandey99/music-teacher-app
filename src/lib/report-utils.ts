export function attendanceRate(present: number, absent: number) {
    const marked = present + absent
    return marked ? `${Math.round(100 * present / marked)}%` : "—"
}

export function csvName(name: string) {
    const safe = /^\s*[=+@-]/.test(name) ? "'" + name : name
    return '"' + safe.replaceAll('"', '""') + '"'
}
