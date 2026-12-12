/** The values that decide how much of the loan a collateral covers. Naira as typed digits or decimal strings. */
interface CoverValues {
  estimated_value: string
  /** The forced-sale value; empty or null when not given. */
  minimum_estimated_value: string | null
}

/** What one item would fetch in a forced sale, in naira: its minimum value, or the estimate when none was given. */
export function saleValue(item: CoverValues): number {
  const value = item.minimum_estimated_value ? item.minimum_estimated_value : item.estimated_value
  return Number(value) || 0
}

/** How much of the loan the collateral covers together, in naira, and whether that's all of it. */
export function collateralCover(items: CoverValues[], loanAmount: string) {
  let covered = 0
  for (const item of items) covered += saleValue(item)
  const loan = Number(loanAmount) || 0
  return { covered, loan, isCovered: loan > 0 && covered >= loan, shortfall: Math.max(loan - covered, 0) }
}
