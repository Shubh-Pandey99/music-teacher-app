
import { describe, it, expect } from 'vitest'
import { limitLogin, rateLimit } from '../src/lib/rate-limit'

describe('Rate Limiter', () => {
    it('should allow requests within limit', () => {
        const key = 'test-allow'
        expect(rateLimit(key, 2, 1000)).toBe(true)
        expect(rateLimit(key, 2, 1000)).toBe(true)
    })

    it('should block requests exceeding limit', () => {
        const key = 'test-block'
        rateLimit(key, 1, 1000)
        expect(rateLimit(key, 1, 1000)).toBe(false)
    })
})

describe('Login attempts', () => {
    it('does not count valid logins or service errors against failed attempts', async () => {
        const key = 'login-repeat'
        for (let i = 0; i < 6; i++) {
            await expect(limitLogin(key, async () => 'teacher')).resolves.toBe('teacher')
            await expect(limitLogin(key, async () => { throw new Error('offline') })).rejects.toThrow('offline')
        }
    })

    it('preserves failed attempts and reserves slots for pending logins', async () => {
        const key = 'login-pending'
        for (let i = 0; i < 4; i++) await limitLogin(key, async () => null)
        const pending = limitLogin(key, async () => 'teacher')
        await expect(limitLogin(key, async () => 'teacher')).rejects.toThrow('Too many')
        await pending
        await expect(limitLogin(key, async () => null)).resolves.toBeNull()
        await expect(limitLogin(key, async () => 'teacher')).rejects.toThrow('Too many')
    })
})
