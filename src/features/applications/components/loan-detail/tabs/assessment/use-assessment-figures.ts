import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { koboToNaira, nairaToKobo } from "@/lib/format/money"
import type { VerificationResult } from "../../../../types"
import { scoreLoan } from "../../../../utils/loan-scorecard"
import { DTI_LIMIT } from "../../../../utils/scorecard"
import { flatRepayment } from "../../../loans/repayment"
import { isSmeLoan } from "../verification/loan-checks"
import type { AffordabilityInputs } from "./affordability-card"

/** Kobo a month from the latest read statement's average credits; null without one. */
export function statementIncomeOf(loan: LoanDetail): number | null {
  const read = loan.statements.filter(
    (statement) => statement.status === "COMPLETED" && statement.average_monthly_credits,
  )
  const latest = read.at(-1)
  return latest ? nairaToKobo(Number(latest.average_monthly_credits)) : null
}

/** Typed naira as kobo; blank is 0. */
function kobo(value: string) {
  return nairaToKobo(Number(value || 0))
}

/** Kobo as the whole naira the inputs hold; blank for none. */
export function asInput(value: number | null | undefined): string {
  return value ? String(Math.round(koboToNaira(value))) : ""
}

/** The collateral's estimated value against the amount asked for; 0 with none. */
function collateralCover(loan: LoanDetail) {
  const value = loan.collaterals.reduce((total, item) => total + Number(item.estimated_value), 0)
  return value / Number(loan.amount)
}

/**
 * The live figures behind the assessment, from what the analyst has typed: the inputs in kobo, this loan's monthly
 * repayment, the score, and how much more could be repaid before the limit.
 */
export function assessmentFigures(
  loan: LoanDetail,
  inputs: AffordabilityInputs,
  checks: Map<VerificationResult["kind"], VerificationResult>,
) {
  const amounts = {
    income: kobo(inputs.income),
    expenses: kobo(inputs.expenses),
    existing: kobo(inputs.existing),
    repayment: flatRepayment(loan.amount, loan.tenor_months, loan.interest_rate).monthly,
  }
  const result = scoreLoan({
    monthlyIncome: amounts.income,
    monthlyExpenses: amounts.expenses,
    existingRepayments: amounts.existing,
    repayment: amounts.repayment,
    checks,
    isSme: isSmeLoan(loan),
    yearsInOperation: loan.loan_applicant.years_in_operation,
    collateralCover: collateralCover(loan),
    guarantorCount: loan.guarantors.length,
  })
  const headroom = Math.round((amounts.income - amounts.expenses) * DTI_LIMIT) - amounts.existing - amounts.repayment
  return { amounts, result, headroom }
}
