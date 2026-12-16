import { expect, it } from "vitest"
import { ledger } from "@/lib/billing"

const date = new Date("2025-01-01")
const entry = { date, amount: 0, id: "p", amountPaise: 10100, refundOf: null }
const account = {
    monthlyFee: 100, monthlyQuota: 2, agreements: [], payments: [entry],
    attendance: [1,2,3].map(day => ({ date: new Date(Date.UTC(2025,0,day)), status: "PRESENT" })),
}

it("keeps original charges and allocates a partial payment to the next package", () => {
    const bill = ledger(account)
    expect(bill.due).toBe(99)
    expect(bill.charges[1].allocations).toEqual([{ payment: "p", paise: 100 }])
})

it("preserves an advance and accounts for a refund in paise", () => {
    const payments = [{ ...entry, amountPaise: 25001 }, { ...entry, id: "r", refundOf: "p", amountPaise: -5000 }]
    expect(ledger({ ...account, payments }).credit).toBe(0.01)
})

it("applies new rates only from the agreed day and bills a make-up once", () => {
    const agreements = [{ start: "2025-01-03", kind: "SESSION", classes: 1, paise: 3399 }]
    const attendance = [...account.attendance, { date, status: "CANCELLED" }, account.attendance[2]]
    expect(ledger({ ...account, agreements, attendance }).total).toBe(167.98)
})

it("charges monthly on the first attended session in each active month", () => {
    const agreements = [{ start: "2025-01-01", kind: "MONTHLY", classes: 1, paise: 30000 }]
    const attendance = [...account.attendance, { date: new Date("2025-03-01"), status: "PRESENT" }]
    expect(ledger({ ...account, agreements, attendance }).total).toBe(600)
})
