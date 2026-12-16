import { COLLATERAL_TYPE_LABELS, isCollateralType, LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatDate } from "@/lib/format/date"
import { formatNaira, nairaToKobo } from "@/lib/format/money"
import { maskValue } from "@/lib/format/mask"
import { nameOf, ownerName, titleCase } from "../components/loan-detail/format"
import { flatRepayment } from "../components/loans/repayment"

/** A label and its value, as one line of the summary. */
export type SummaryFact = [label: string, value: string]

/** A titled table in the summary: its column headings, then a row per item. */
export interface SummaryTable {
  title: string
  columns: string[]
  rows: string[][]
  /** What it says when there are no rows. */
  empty: string
}

/** Everything the borrower summary shows, worked out from the application. */
export interface BorrowerSummary {
  reference: string
  borrower: string
  loan: SummaryFact[]
  applicant: SummaryFact[]
  progress: SummaryFact[]
  tables: SummaryTable[]
}

/** Naira from the API's decimal string, e.g. "₦1,500,000". */
function naira(value: string): string {
  return formatNaira(nairaToKobo(Number(value)))
}

/** A date written out, or blank. */
function dateOrBlank(value: string | null | undefined): string {
  return value ? formatDate(value, "d MMM yyyy") : ""
}

/** An identity number as the app shows it before it's revealed: first and last two digits only. */
function masked(value: string): string {
  return value ? maskValue(value) : ""
}

/** The collateral type in words, also for older types the form no longer offers. */
function collateralType(type: string, label: string): string {
  return isCollateralType(type) ? COLLATERAL_TYPE_LABELS[type] : label
}

/**
 * The vital facts of an application for a printed summary: the loan, the borrower, where it stands, then the
 * guarantors and collateral. BVN and NIN are masked as they are on screen.
 */
export function borrowerSummary(loan: LoanDetail): BorrowerSummary {
  const applicant = loan.loan_applicant
  const repayment = flatRepayment(loan.amount, loan.tenor_months, loan.interest_rate)
  return {
    reference: loan.reference,
    borrower: titleCase(nameOf(applicant)),
    loan: [
      ["Product", loan.loan_product.name],
      ["Amount requested", naira(loan.amount)],
      ["Tenor", `${loan.tenor_months} months`],
      ["Interest rate", `${Number(loan.interest_rate).toFixed(2)}% flat a month`],
      ["Monthly repayment", formatNaira(repayment.monthly)],
      ["Total repayable", formatNaira(repayment.total)],
      ["Purpose", loan.purpose],
    ],
    applicant: [
      ["Full name", titleCase(nameOf(applicant))],
      ["Phone", applicant.phone],
      ["Email", applicant.email],
      ["Date of birth", dateOrBlank(applicant.date_of_birth)],
      ["BVN", masked(applicant.bvn)],
      ["NIN", masked(applicant.nin)],
      ["Home address", applicant.address],
      ["Account", [applicant.account_number, applicant.account_name].filter(Boolean).join(" · ")],
      ["Sector", applicant.sector.name],
      ["Business", applicant.type_of_work.name],
      ["Business address", applicant.business_address],
      ["Years in operation", String(applicant.years_in_operation)],
      ["State", applicant.state],
    ],
    progress: [
      ["Stage", LOAN_STAGE_LABELS[loan.stage]],
      ["Status", loan.status_label],
      ["Applicant's answer to the offer", loan.applicant_response_label],
      ["Branch", loan.branch.name],
      ["Relationship officer", titleCase(nameOf(loan.relationship_officer))],
      ["Credit analyst", loan.credit_analyst ? titleCase(nameOf(loan.credit_analyst)) : ""],
      ["Applied", dateOrBlank(loan.created_at)],
      ["Final approval", dateOrBlank(loan.final_approved_at)],
      ["Offer sent", dateOrBlank(loan.offer_sent_at)],
      ["Disbursed", dateOrBlank(loan.disbursed_at)],
    ],
    tables: [
      {
        title: "Guarantors",
        columns: ["Name", "Relationship", "Phone", "Occupation", "BVN"],
        rows: loan.guarantors.map((guarantor) => [
          titleCase(nameOf(guarantor)),
          guarantor.relationship_to_applicant,
          guarantor.phone,
          guarantor.occupation,
          masked(guarantor.bvn),
        ]),
        empty: "No guarantors on this application.",
      },
      {
        title: "Collateral",
        columns: ["Item", "Type", "Pledged by", "Estimated value"],
        rows: loan.collaterals.map((collateral) => [
          collateral.name,
          collateralType(collateral.collateral_type, collateral.collateral_type_label),
          ownerName(collateral, loan.guarantors),
          naira(collateral.estimated_value),
        ]),
        empty: "No collateral on this application.",
      },
    ],
  }
}
