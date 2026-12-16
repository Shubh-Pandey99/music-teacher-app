// Resume a protected page after an expired session, including date and report filters.
export function loginDestination(loginUrl: URL) {
    const callback = loginUrl.searchParams.get("callbackUrl")
    if (callback) {
        try {
            const target = new URL(callback, loginUrl.origin)
            if (target.origin === loginUrl.origin && target.protocol === loginUrl.protocol &&
                /^\/(attendance|dashboard|fees|reports|students|workspace)(\/|$)/.test(target.pathname)) {
                return target.pathname + target.search
            }
        } catch {
            // Ignore malformed callbacks and use the normal sign-in destination.
        }
    }
    return "/dashboard"
}
