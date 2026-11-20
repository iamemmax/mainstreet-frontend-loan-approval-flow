import { nairaToKobo } from "@/lib/format/money"

/** What a loan costs on a flat monthly rate. Kobo. */
export interface FlatRepayment {
  monthly: number
  total: number
  interest: number
}

/**
 * Repayments on a flat monthly rate: the same interest every month on the full amount. `amount` and `ratePercent`
 * are the API's decimal strings ("1500000.00", "3.50"). Fees aren't in the API yet, so they're not included.
 */
export function flatRepayment(amount: string, tenorMonths: number, ratePercent: string): FlatRepayment {
  const principal = nairaToKobo(Number(amount))
  const interest = Math.round(principal * (Number(ratePercent) / 100) * tenorMonths)
  const total = principal + interest
  return { monthly: Math.round(total / Math.max(tenorMonths, 1)), total, interest }
}
