
// Simple in-memory rate limiter for server actions
const trackers = new Map<string, { count: number; expires: number }>()

/**
 * Basic rate limiting helper
 * @param key Unique key (e.g., user IP + action)
 * @param limit Max attempts
 * @param windowMs Time window in milliseconds
 * @returns boolean - true if allowed, false if limited
 */
export function rateLimit(key: string, limit: number, windowMs: number) {
    const now = Date.now()
    const tracker = trackers.get(key)

    if (!tracker || now > tracker.expires) {
        trackers.set(key, { count: 1, expires: now + windowMs })
        return true
    }

    if (tracker.count >= limit) {
        return false
    }

    tracker.count++
    return true
}

// Reserve a slot before checking credentials so concurrent requests count too.
export async function limitLogin<T>(key: string, verify: () => Promise<T | null>) {
    if (!rateLimit(key, 5, 15 * 60 * 1000)) {
        throw new Error("Too many login attempts. Please try again in 15 minutes.")
    }

    const window = trackers.get(key)!
    let rejected = false
    try {
        const user = await verify()
        rejected = user === null
        return user
    } finally {
        // Release only this request's slot, even if a new window has started.
        if (!rejected) window.count--
    }
}
