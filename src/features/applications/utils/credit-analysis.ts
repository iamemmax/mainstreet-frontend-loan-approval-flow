/**
 * Small sums for the credit analyst's appraisal tables, worked out as the analyst types. The appraisal's own figures
 * and ratio checks come from the API (`GET loans/<id>/appraisal-analysis/`), never from here.
 */

/** A typed amount or count as a number; blank or junk is 0. */
export function amountOf(value: string): number {
  const parsed = Number(value.replace(/,/g, ""))
  return Number.isFinite(parsed) ? parsed : 0
}

/** "2026-05" → "May 2026". */
export function monthLabel(month: string): string {
  const [year, number] = month.split("-").map(Number)
  return new Date(year, number - 1, 1).toLocaleDateString("en-GB", { month: "short", year: "numeric" })
}

/** One bank account's months as the turnover table holds them: typed text, blank when not entered. */
export interface TurnoverAccountValues {
  months: { month: string; inflow: string; transaction_count: string }[]
}

/** One month across every account. */
export interface ConsolidatedMonth {
  month: string
  inflow: number
  count: number
}

/**
 * Totals and monthly averages of one account, or of all of them. As the API works it out, the average is the total
 * over every month, so it's null until each month has a figure.
 */
export interface TurnoverTotals {
  inflow: number
  count: number
  averageInflow: number | null
  averageCount: number | null
}

/** Totals over the months; averages only once every month has an inflow. */
function totalsOf(months: { inflow: number; count: number; hasData: boolean }[]): TurnoverTotals {
  let inflow = 0
  let count = 0
  let isComplete = months.length > 0
  for (const month of months) {
    inflow += month.inflow
    count += month.count
    if (!month.hasData) isComplete = false
  }
  if (!isComplete) return { inflow, count, averageInflow: null, averageCount: null }
  return { inflow, count, averageInflow: inflow / months.length, averageCount: count / months.length }
}

/** Each account's totals, then every month consolidated across the accounts and their totals. */
export function turnoverSummary(accounts: TurnoverAccountValues[]) {
  const perAccount = accounts.map((account) =>
    totalsOf(
      account.months.map((month) => ({
        inflow: amountOf(month.inflow),
        count: amountOf(month.transaction_count),
        hasData: month.inflow.trim() !== "",
      })),
    ),
  )
  const consolidatedWithData = (accounts[0]?.months ?? []).map(({ month }) => {
    let inflow = 0
    let count = 0
    let hasData = false
    for (const account of accounts) {
      const entry = account.months.find((candidate) => candidate.month === month)
      if (!entry) continue
      inflow += amountOf(entry.inflow)
      count += amountOf(entry.transaction_count)
      if (entry.inflow.trim() !== "") hasData = true
    }
    return { month, inflow, count, hasData }
  })
  const consolidated: ConsolidatedMonth[] = consolidatedWithData.map(({ month, inflow, count }) => ({
    month,
    inflow,
    count,
  }))
  return { perAccount, consolidated, total: totalsOf(consolidatedWithData) }
}

/** A credit history row as the table holds it. */
export interface BorrowingValues {
  monthly_rental: string
  outstanding_balance: string
  /** Internal borrowings only. */
  status?: string
}

/**
 * What a credit history table adds up to. With Mainstreet: the running loans' rental and balance. Elsewhere, as the
 * API counts them: the rental of loans with a balance still owed, and every balance.
 */
export function borrowingTotals(rows: BorrowingValues[], kind: "internal" | "external") {
  let rental = 0
  let outstanding = 0
  for (const row of rows) {
    const balance = amountOf(row.outstanding_balance)
    if (kind === "internal" && row.status === "CLOSED") continue
    if (kind === "internal" || balance > 0) rental += amountOf(row.monthly_rental)
    outstanding += balance
  }
  return { rental, outstanding }
}
