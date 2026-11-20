import type { Product } from "@/features/admin/types"
import { formatNaira, nairaToKobo } from "@/lib/format/money"

/** The line under a range-limited field: the range, flagged when the typed value is outside it. */
export interface RangeHint {
  text: string
  invalid: boolean
}

/** The product's amount range under "Amount requested". `amount` is whole naira as typed digits. */
export function amountHint(product: Product | undefined, amount: string | undefined): RangeHint | undefined {
  if (!product) return undefined
  const range = `${formatNaira(product.minAmount)} – ${formatNaira(product.maxAmount)}`
  if (!amount) return { text: `Between ${range}`, invalid: false }
  const kobo = nairaToKobo(Number(amount))
  const outside = kobo < product.minAmount || kobo > product.maxAmount
  return { text: outside ? `Must be ${range}` : `Between ${range}`, invalid: outside }
}

/** The product's tenor range under "Tenor". `tenor` is whole months as typed digits. */
export function tenorHint(product: Product | undefined, tenor: string | undefined): RangeHint | undefined {
  if (!product) return undefined
  const range = `${product.minTenorMonths}–${product.maxTenorMonths} months`
  if (!tenor) return { text: range, invalid: false }
  const months = Number(tenor)
  const outside = months < product.minTenorMonths || months > product.maxTenorMonths
  return { text: outside ? `Must be ${range}` : range, invalid: outside }
}
