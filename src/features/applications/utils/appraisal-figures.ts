import type { AppraisalFigures } from "@/features/api/types/loans/appraisal-analysis.types"

/**
 * The appraisal worked out as the analyst types, with the API's own formulas (GET loans/<id>/appraisal-analysis/):
 * money to the kobo, ratios from the rounded money. Saving stores the API's figures, which are what everyone else
 * sees; this only keeps the sheet live in between.
 */

/** What the appraisal is worked out from, as the form holds it: typed text, blank when not entered. */
export interface AppraisalSources {
  appraisal: {
    cash_at_bank: string
    stock: string
    prepayment: string
    fixed_assets: string
    profit_margin_percent: string
    monthly_expenses: string
    recommended_amount: string
    interest_rate: string
    tenor_months: string
    stock_hypothecation_value: string
  }
  external_borrowings: { monthly_rental: string; outstanding_balance: string }[]
  accounts: { months: { month: string; inflow: string }[] }[]
  collaterals: { forced_sale_value: string }[]
  /** The six turnover months, e.g. "2026-05". */
  turnoverMonths: string[]
}

/** A typed figure as a number, or null when blank. */
export function figure(value: string | undefined): number | null {
  const plain = (value ?? "").replace(/,/g, "").trim()
  if (plain === "") return null
  const parsed = Number(plain)
  return Number.isFinite(parsed) ? parsed : null
}

/** Rounded to two places: money to the kobo, ratios to the hundredth. */
function round2(value: number): number {
  return Math.round(value * 100) / 100
}

/** A figure as the API writes it, "1500000.00", or null. */
function asText(value: number | null): string | null {
  return value === null ? null : value.toFixed(2)
}

/** Every value given, added up; null when any is missing. */
function sumAll(values: (number | null)[]): number | null {
  let total = 0
  for (const value of values) {
    if (value === null) return null
    total += value
  }
  return total
}

/** Each month's inflows across the accounts, the six totalled, ÷ 6; null until every month has a figure. */
function averageTurnover(sources: AppraisalSources): number | null {
  if (sources.accounts.length === 0 || sources.turnoverMonths.length === 0) return null
  let total = 0
  for (const month of sources.turnoverMonths) {
    let monthTotal: number | null = null
    for (const account of sources.accounts) {
      const inflow = figure(account.months.find((entry) => entry.month === month)?.inflow)
      if (inflow !== null) monthTotal = (monthTotal ?? 0) + inflow
    }
    if (monthTotal === null) return null
    total += monthTotal
  }
  return round2(total / sources.turnoverMonths.length)
}

/** `part ÷ whole × scale`, or null when either is missing; "not calculated" shows as NaN for a divisor of 0 or less. */
function ratio(part: number | null, whole: number | null, scale: number): number | null {
  if (part === null || whole === null) return null
  if (whole <= 0) return Number.NaN
  return round2((part / whole) * scale)
}

/** Every figure on the appraisal's worked-out side. */
export function appraisalFigures(sources: AppraisalSources): AppraisalFigures {
  const inputs = sources.appraisal
  const amount = figure(inputs.recommended_amount)
  const rate = figure(inputs.interest_rate)
  const tenor = figure(inputs.tenor_months)
  const margin = figure(inputs.profit_margin_percent)
  const expenses = figure(inputs.monthly_expenses)

  const assets = sumAll([inputs.cash_at_bank, inputs.stock, inputs.prepayment, inputs.fixed_assets].map(figure))
  const turnover = averageTurnover(sources)
  const gross = turnover !== null && margin !== null ? round2((turnover * margin) / 100) : null
  const net = gross !== null && expenses !== null ? round2(gross - expenses) : null

  const hasTerms = amount !== null && rate !== null && tenor !== null && tenor > 0
  const interest = hasTerms ? round2((amount * rate * tenor) / 100) : null
  const repayment = hasTerms && interest !== null ? round2(amount + interest) : null
  const installment = hasTerms && repayment !== null ? round2(repayment / tenor) : null

  let externalRentals = 0
  let outstanding = 0
  for (const loan of sources.external_borrowings) {
    const balance = figure(loan.outstanding_balance) ?? 0
    if (balance > 0) externalRentals += figure(loan.monthly_rental) ?? 0
    outstanding += balance
  }
  const rentals = installment !== null ? round2(installment + externalRentals) : null

  let collateral = figure(inputs.stock_hypothecation_value) ?? 0
  for (const item of sources.collaterals) collateral += figure(item.forced_sale_value) ?? 0

  const gearingPart = amount !== null ? outstanding + amount : null
  return {
    total_assets: asText(assets),
    average_monthly_turnover: asText(turnover),
    monthly_gross_profit: asText(gross),
    monthly_net_profit: asText(net),
    monthly_installment: asText(installment),
    total_interest: asText(interest),
    total_repayment: asText(repayment),
    total_external_rentals: asText(round2(externalRentals)),
    total_monthly_rentals: asText(rentals),
    total_outstanding_loans: asText(round2(outstanding)),
    total_collateral_value: asText(round2(collateral)),
    debt_to_income_percent: asText(ratio(rentals, net, 100)),
    gearing_percent: asText(ratio(gearingPart, assets, 100)),
    asset_to_loan_ratio: asText(ratio(assets, amount, 1)),
    tangible_collateral_coverage: asText(ratio(collateral, amount, 100)),
  }
}
