import type { LoanListItem } from "@/features/api/types/loans/loans.types"
import { downloadCsv } from "@/lib/export/csv"
import { formatDate } from "@/lib/format/date"
import { koboToNaira } from "@/lib/format/money"
import { nameOf, titleCase } from "../components/loan-detail/format"
import { flatRepayment } from "../components/loans/repayment"

/** The columns of an applications export, in order. Amounts are plain naira so a spreadsheet can add them up. */
export const LOAN_EXPORT_HEADER = [
  "Reference",
  "Applicant",
  "Product",
  "Branch",
  "Region",
  "Relationship officer",
  "Credit analyst",
  "Amount (NGN)",
  "Tenor (months)",
  "Rate (% a month, flat)",
  "Monthly repayment (NGN)",
  "Total repayable (NGN)",
  "Stage",
  "Status",
  "Applicant response",
  "Applied",
  "Last updated",
]

/** One application as a row of the export, matching `LOAN_EXPORT_HEADER`. */
export function loanExportRow(loan: LoanListItem): (string | number)[] {
  const repayment = flatRepayment(loan.amount, loan.tenor_months, loan.interest_rate)
  return [
    loan.reference,
    titleCase(loan.applicant_name),
    loan.loan_product.name,
    loan.branch.name,
    loan.region?.name ?? "",
    titleCase(nameOf(loan.relationship_officer)),
    loan.credit_analyst ? titleCase(nameOf(loan.credit_analyst)) : "",
    Number(loan.amount),
    loan.tenor_months,
    Number(loan.interest_rate),
    koboToNaira(repayment.monthly),
    koboToNaira(repayment.total),
    loan.stage_label,
    loan.status_label,
    loan.applicant_response_label,
    formatDate(loan.created_at, "yyyy-MM-dd"),
    formatDate(loan.updated_at, "yyyy-MM-dd"),
  ]
}

/** Saves applications as a CSV named after what they are and today's date, e.g. "applications-2026-12-16.csv". */
export function downloadLoansCsv(name: string, loans: LoanListItem[]) {
  downloadCsv(`${name}-${formatDate(new Date(), "yyyy-MM-dd")}.csv`, LOAN_EXPORT_HEADER, loans.map(loanExportRow))
}
