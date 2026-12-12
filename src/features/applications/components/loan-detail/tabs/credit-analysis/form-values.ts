import type { CreditFacility } from "@/features/applications/types"
import type {
  AppraisalAnalysis,
  AppraisalAnalysisBody,
  AppraisalInputsBody,
  Borrowing,
  BorrowingBody,
} from "@/features/api/types/loans/appraisal-analysis.types"
import type { LoanCreditReport } from "@/features/api/types/loans/loan-review.types"
import { koboToNaira } from "@/lib/format/money"
import type { AppraisalFormValues, BorrowingRow, TurnoverAccountRow } from "./schema"

/** A rate or percent as the form types it: "25.00" → "25", "3.50" stays; null → blank. */
export function decimalText(value: string | null | undefined): string {
  if (value === null || value === undefined) return ""
  return value.endsWith(".00") ? value.slice(0, -3) : value
}

/** Naira as the amount inputs take it, whole: "113333.33" → "113333"; null → blank. */
export function nairaText(value: string | null | undefined): string {
  if (value === null || value === undefined || value === "") return ""
  const naira = Number(value)
  return Number.isFinite(naira) ? String(Math.round(naira)) : ""
}

/** A whole number as text, or blank. */
function integerText(value: number | null | undefined): string {
  return value === null || value === undefined ? "" : String(value)
}

/** A blank row of credit history. */
export function emptyBorrowingRow(): BorrowingRow {
  return {
    institution: "",
    start_date: "",
    end_date: "",
    amount: "",
    monthly_rental: "",
    tenor_months: "",
    outstanding_balance: "",
    classification: "PERFORMING",
    status: "RUNNING",
  }
}

/** A saved borrowing as a form row. */
function borrowingRowFrom(borrowing: Borrowing): BorrowingRow {
  return {
    id: borrowing.id,
    institution: borrowing.institution ?? "",
    start_date: borrowing.start_date ?? "",
    end_date: borrowing.end_date ?? "",
    amount: nairaText(borrowing.amount),
    monthly_rental: nairaText(borrowing.monthly_rental),
    tenor_months: integerText(borrowing.tenor_months),
    outstanding_balance: nairaText(borrowing.outstanding_balance),
    classification: borrowing.classification,
    status: borrowing.status ?? "",
  }
}

/** The active turnover version's accounts, with a blank for any of the six months it lacks; none before it's built. */
function accountRowsFrom(analysis: AppraisalAnalysis): TurnoverAccountRow[] {
  const active = analysis.bank_turnovers.find((version) => version.is_active)
  if (!active) return []
  return active.accounts.map((account) => ({
    bank_name: account.bank_name,
    account_number: account.account_number,
    months: analysis.turnover_months.map((month) => {
      const entry = account.months.find((candidate) => candidate.month === month)
      return {
        month,
        inflow: nairaText(entry?.inflow),
        transaction_count: integerText(entry?.transaction_count),
      }
    }),
  }))
}

/**
 * The form's starting values from the analysis. Until the analyst enters their own, the amount, rate and tenor
 * start from the terms applied for.
 */
export function appraisalFormValues(analysis: AppraisalAnalysis): AppraisalFormValues {
  const saved = analysis.appraisal
  const terms = analysis.loan_terms
  return {
    appraisal: {
      cash_at_bank: nairaText(saved?.cash_at_bank),
      stock: nairaText(saved?.stock),
      prepayment: nairaText(saved?.prepayment),
      fixed_assets: nairaText(saved?.fixed_assets),
      profit_margin_percent: decimalText(saved?.profit_margin_percent),
      monthly_expenses: nairaText(saved?.monthly_expenses),
      recommended_amount: nairaText(saved?.recommended_amount ?? terms.amount),
      interest_rate: decimalText(saved?.interest_rate ?? terms.interest_rate),
      tenor_months: integerText(saved?.tenor_months ?? terms.tenor_months),
      stock_hypothecation_value: nairaText(saved?.stock_hypothecation_value),
    },
    internal_borrowings: analysis.internal_borrowings.map(borrowingRowFrom),
    external_borrowings: analysis.external_borrowings.map(borrowingRowFrom),
    accounts: accountRowsFrom(analysis),
    collaterals: analysis.collaterals.map((collateral) => ({
      id: collateral.id,
      forced_sale_value: nairaText(collateral.forced_sale_value),
      chassis_number: collateral.chassis_number,
      registration_number: collateral.registration_number,
      colour: collateral.colour,
      year: integerText(collateral.year),
    })),
  }
}

/** Typed text as the API's decimal: separators dropped, blank as null. */
function decimalOrNull(value: string): string | null {
  const plain = value.replace(/,/g, "").trim()
  return plain === "" ? null : plain
}

/** Typed text as a whole number, blank as null. */
function integerOrNull(value: string): number | null {
  const plain = value.replace(/,/g, "").trim()
  return plain === "" ? null : Number(plain)
}

/** The appraisal inputs as sent: every one, so a cleared field is cleared on the server too. */
function appraisalBody(values: AppraisalFormValues["appraisal"]): AppraisalInputsBody {
  return {
    cash_at_bank: decimalOrNull(values.cash_at_bank),
    stock: decimalOrNull(values.stock),
    prepayment: decimalOrNull(values.prepayment),
    fixed_assets: decimalOrNull(values.fixed_assets),
    profit_margin_percent: decimalOrNull(values.profit_margin_percent),
    monthly_expenses: decimalOrNull(values.monthly_expenses),
    recommended_amount: decimalOrNull(values.recommended_amount),
    interest_rate: decimalOrNull(values.interest_rate),
    tenor_months: integerOrNull(values.tenor_months),
    stock_hypothecation_value: decimalOrNull(values.stock_hypothecation_value),
  }
}

/** One credit history row as sent. Only other lenders' loans name an institution; only Mainstreet's have a status. */
function borrowingBody(row: BorrowingRow, kind: "internal" | "external"): BorrowingBody {
  const body: BorrowingBody = {
    start_date: row.start_date || null,
    end_date: row.end_date || null,
    amount: decimalOrNull(row.amount) ?? "0",
    monthly_rental: decimalOrNull(row.monthly_rental) ?? "0",
    tenor_months: integerOrNull(row.tenor_months),
    outstanding_balance: decimalOrNull(row.outstanding_balance) ?? "0",
    classification: row.classification,
  }
  if (row.id) body.id = row.id
  if (kind === "external") body.institution = row.institution.trim()
  if (kind === "internal") body.status = row.status
  return body
}

/** True when a section differs from what was loaded. */
function hasChanged<Key extends keyof AppraisalFormValues>(
  values: AppraisalFormValues,
  loaded: AppraisalFormValues,
  key: Key,
): boolean {
  return JSON.stringify(values[key]) !== JSON.stringify(loaded[key])
}

/**
 * The PUT body: only the sections that changed, since the API leaves the rest as they are (and saving the bank
 * turnover makes a new version). The appraisal goes on the first save even untouched, so the terms it starts from
 * are stored.
 */
export function appraisalBodyFrom(
  values: AppraisalFormValues,
  loaded: AppraisalFormValues,
  isFirstSave: boolean,
): AppraisalAnalysisBody {
  const body: AppraisalAnalysisBody = {}
  if (isFirstSave || hasChanged(values, loaded, "appraisal")) body.appraisal = appraisalBody(values.appraisal)
  if (hasChanged(values, loaded, "internal_borrowings")) {
    body.internal_borrowings = values.internal_borrowings.map((row) => borrowingBody(row, "internal"))
  }
  if (hasChanged(values, loaded, "external_borrowings")) {
    body.external_borrowings = values.external_borrowings.map((row) => borrowingBody(row, "external"))
  }
  if (hasChanged(values, loaded, "accounts")) {
    body.bank_turnover = {
      accounts: values.accounts.map((account) => ({
        bank_name: account.bank_name.trim(),
        account_number: account.account_number.trim(),
        months: account.months.map((month) => ({
          month: month.month,
          inflow: decimalOrNull(month.inflow),
          transaction_count: integerOrNull(month.transaction_count),
        })),
      })),
    }
  }
  if (hasChanged(values, loaded, "collaterals")) {
    body.collaterals = values.collaterals.map((collateral) => ({
      id: collateral.id,
      forced_sale_value: decimalOrNull(collateral.forced_sale_value),
      chassis_number: collateral.chassis_number.trim(),
      registration_number: collateral.registration_number.trim(),
      colour: collateral.colour.trim(),
      year: integerOrNull(collateral.year),
    }))
  }
  return body
}

/** How the bureaus' facility status reads on the bank's classification. */
const CLASSIFICATION: Record<CreditFacility["status"], BorrowingRow["classification"]> = {
  performing: "PERFORMING",
  closed: "PERFORMING",
  late_30: "WATCHLIST",
  late_60: "SUBSTANDARD",
  late_90: "DOUBTFUL",
  written_off: "LOST",
}

/** Whole naira as digits, from kobo. */
function nairaDigits(kobo: number): string {
  return String(Math.round(koboToNaira(kobo)))
}

/** One bureau facility as a credit history row. */
function borrowingRowFromFacility(facility: CreditFacility): BorrowingRow {
  return {
    institution: facility.lender,
    start_date: facility.openedAt.slice(0, 10),
    end_date: facility.status === "closed" ? facility.lastReportedAt.slice(0, 10) : "",
    amount: nairaDigits(facility.amount),
    monthly_rental: nairaDigits(facility.monthlyRepayment),
    tenor_months: "",
    outstanding_balance: nairaDigits(facility.outstanding),
    classification: CLASSIFICATION[facility.status],
    status: facility.status === "closed" ? "CLOSED" : "RUNNING",
  }
}

/** True for a facility the bank itself granted. */
function isHomeLoan(facility: NonNullable<LoanCreditReport>["facilities"][number]) {
  return /mainstreet/i.test(facility.lender)
}

/**
 * The bank's own loans from the credit report, as history rows. Other lenders' loans aren't taken from it: the
 * analyst enters those by hand, from what the applicant declares and their statements show.
 */
export function internalHistoryFromReport(report: NonNullable<LoanCreditReport>): BorrowingRow[] {
  return report.facilities.filter(isHomeLoan).map(borrowingRowFromFacility)
}
