import { addDays, format, isValid, parseISO } from "date-fns"
import { titleCase } from "@/features/applications/components/loan-detail/format"
import { BRAND } from "@/lib/brand"
import { formatNaira, koboToNaira, nairaToKobo, type Kobo } from "@/lib/format/money"
import type { OfferFee, OfferInstalment, OfferLetter } from "../types/offer-letter"

/** Days between term loan instalments, as the bank schedules them. */
export const INSTALMENT_DAYS = 30

/** One row of the repayment schedule. Money in kobo. */
export interface ScheduleRow {
  number: number
  dueDate: Date
  principal: Kobo
  interest: Kobo
  total: Kobo
}

/** Everything a letter design shows, worked out from what the credit admin typed. */
export interface LetterFigures {
  bankName: string
  date: string
  heading: string
  intro: string
  addressLines: string[]
  amount: string
  tenor: string
  interest: string
  expiry: string
  /** Term loan: the schedule's totals; zero for an overdraft. */
  totalInterest: string
  amountPayable: string
  fees: [label: string, value: string][]
  securities: string[]
  conditions: string[]
  clauses: string[]
  schedule: ScheduleRow[]
  scheduleTotals: { principal: Kobo; interest: Kobo; total: Kobo }
}

/** A typed number, or 0 when blank or not a number. */
function numberOf(value: string): number {
  const parsed = Number(value.replace(/,/g, "").trim())
  return Number.isFinite(parsed) ? parsed : 0
}

/** A "yyyy-MM-dd" date, or null when blank or not a date. */
export function dateOf(value: string): Date | null {
  if (!value) return null
  const parsed = parseISO(value)
  return isValid(parsed) ? parsed : null
}

/** "21st December, 2026", as the bank dates its letters; blank for no date. */
export function letterDate(value: string | Date | null): string {
  const date = typeof value === "string" ? dateOf(value) : value
  return date ? format(date, "do MMMM, yyyy") : ""
}

/** The amount in kobo. */
export function amountOf(letter: Pick<OfferLetter, "amount">): Kobo {
  return nairaToKobo(numberOf(letter.amount))
}

/** "₦700,000.00". */
export function money(kobo: Kobo): string {
  return formatNaira(kobo, "full")
}

/** A charge as printed: "1% (₦7,000.00)", "₦1,000.00", or the words typed. */
export function feeText(fee: OfferFee, amount: Kobo): string {
  if (fee.kind === "text") return fee.value
  const value = numberOf(fee.value)
  if (fee.kind === "amount") return money(nairaToKobo(value))
  return `${value}% (${money(Math.round((amount * value) / 100))})`
}

/** The instalments as edited by hand, numbered in order; one without a valid date yet is left out. */
export function editedSchedule(instalments: OfferInstalment[]): ScheduleRow[] {
  const rows: ScheduleRow[] = []
  for (const instalment of instalments) {
    const dueDate = dateOf(instalment.dueDate)
    if (!dueDate) continue
    const principal = nairaToKobo(numberOf(instalment.principal))
    const interest = nairaToKobo(numberOf(instalment.interest))
    rows.push({ number: rows.length + 1, dueDate, principal, interest, total: principal + interest })
  }
  return rows
}

/** Kobo as the editor shows it: "116,666.66". */
export function nairaInput(kobo: Kobo): string {
  return koboToNaira(kobo).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** Schedule rows as instalments to edit by hand, so editing starts from the worked-out schedule. */
export function instalmentsFrom(rows: ScheduleRow[]): OfferInstalment[] {
  return rows.map((row) => ({
    dueDate: format(row.dueDate, "yyyy-MM-dd"),
    principal: nairaInput(row.principal),
    interest: nairaInput(row.interest),
  }))
}

/** The term loan's instalments: as edited by hand when they have been, otherwise worked out. */
export function repaymentSchedule(letter: OfferLetter): ScheduleRow[] {
  if (letter.instalments.length > 0) return editedSchedule(letter.instalments)
  return workedOutSchedule(letter)
}

/**
 * The schedule worked out from the facility: the principal split evenly (the last takes the rounding, as the
 * bank's schedules do) and flat interest on the full amount each month, every 30 days from the first due date.
 */
export function workedOutSchedule(
  letter: Pick<OfferLetter, "amount" | "tenor" | "tenorUnit" | "interestRate" | "firstDueDate">,
): ScheduleRow[] {
  const count = Math.floor(numberOf(letter.tenor))
  const firstDue = dateOf(letter.firstDueDate)
  if (letter.tenorUnit !== "months" || count < 1 || count > 120 || !firstDue) return []
  const amount = amountOf(letter)
  const principal = Math.floor(amount / count)
  const interest = Math.round((amount * numberOf(letter.interestRate)) / 100)
  const rows: ScheduleRow[] = []
  for (let index = 0; index < count; index++) {
    const isLast = index === count - 1
    const rowPrincipal = isLast ? amount - principal * (count - 1) : principal
    rows.push({
      number: index + 1,
      dueDate: addDays(firstDue, index * INSTALMENT_DAYS),
      principal: rowPrincipal,
      interest,
      total: rowPrincipal + interest,
    })
  }
  return rows
}

/** The schedule's column totals. */
export function totalsOf(rows: ScheduleRow[]) {
  const totals = { principal: 0, interest: 0, total: 0 }
  for (const row of rows) {
    totals.principal += row.principal
    totals.interest += row.interest
    totals.total += row.total
  }
  return totals
}

/** The PDF's file name: the borrower's name, e.g. "Lawan Adamu - Offer Letter.pdf"; the reference without one. */
export function letterFileName(letter: Pick<OfferLetter, "borrowerName" | "reference">): string {
  const name = titleCase(
    letter.borrowerName
      .replace(/[\\/:*?"<>|]/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  )
  return `${name || letter.reference || "Offer"} - Offer Letter.pdf`
}

/** Swaps {{borrower}}, {{amount}}, {{facility}} and {{applicationDate}} for the letter's own values. */
export function fillPlaceholders(text: string, letter: OfferLetter): string {
  const values: Record<string, string> = {
    borrower: letter.borrowerName,
    amount: money(amountOf(letter)),
    facility: letter.facilityType,
    applicationDate: letterDate(letter.applicationDate),
  }
  return text.replace(/\{\{(\w+)\}\}/g, (match, key: string) => values[key] ?? match)
}

/** Non-blank lines. */
function linesOf(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
}

/** Paragraphs split on blank lines. */
function paragraphsOf(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

/** "6 MONTHS" or "360 DAYS". */
function tenorText(letter: OfferLetter): string {
  const value = Math.floor(numberOf(letter.tenor))
  const unit = letter.tenorUnit === "months" ? "MONTH" : "DAY"
  return `${value} ${unit}${value === 1 ? "" : "S"}`
}

/** Everything the letter shows, filled in and worked out. */
export function letterFigures(letter: OfferLetter): LetterFigures {
  const amount = amountOf(letter)
  const schedule = repaymentSchedule(letter)
  const scheduleTotals = totalsOf(schedule)
  const fill = (text: string) => fillPlaceholders(text, letter)
  const lastDue = schedule.at(-1)?.dueDate ?? null
  return {
    bankName: BRAND.bank_legal_name.toUpperCase(),
    date: letterDate(letter.date),
    heading: fill(letter.heading),
    intro: fill(letter.intro),
    addressLines: linesOf(letter.address),
    amount: money(amount),
    tenor: tenorText(letter),
    interest: `${numberOf(letter.interestRate)}% ${letter.interestBasis}`.trim(),
    expiry: letter.tenorUnit === "months" ? letterDate(lastDue) : letterDate(letter.expiryDate),
    totalInterest: money(scheduleTotals.interest),
    amountPayable: money(scheduleTotals.total),
    fees: letter.fees.filter((fee) => fee.label.trim()).map((fee) => [fee.label, feeText(fee, amount)]),
    securities: linesOf(fill(letter.securities)),
    conditions: linesOf(fill(letter.conditions)),
    clauses: paragraphsOf(fill(letter.clauses)),
    schedule,
    scheduleTotals,
  }
}
