import type { LoanStage, LoanStatus } from "@/features/api/types/loans/loans.types"
import { nairaToKobo, type Kobo } from "@/lib/format/money"
import { setIntent } from "@/lib/navigation/intent"

/** The API's naira decimal string ("61250000.00") as kobo, for `<MoneyText>`. */
export function amountKobo(amount: string): Kobo {
  return nairaToKobo(Number(amount))
}

/** Hands the applications list its starting filters, just before a link opens it. */
export function openApplications(filters: { stage?: LoanStage; status?: LoanStatus }) {
  const kept: Record<string, string> = {}
  if (filters.stage) kept.stage = filters.stage
  if (filters.status) kept.status = filters.status
  setIntent("applications", { filters: kept })
}

/** "Good morning" until noon, "Good afternoon" until five, then "Good evening". */
export function greeting(now: Date) {
  const hour = now.getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}
