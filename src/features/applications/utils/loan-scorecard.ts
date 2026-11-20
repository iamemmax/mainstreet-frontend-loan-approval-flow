import type { VerificationResult } from "../types"
import { affordabilityFactor, scoreFromFactors, type ScoreFactor, type ScoreResult } from "./scorecard"

/** What a loans-API application is scored on. Money is kobo a month. */
export interface LoanScoreInput {
  monthlyIncome: number
  monthlyExpenses: number
  existingRepayments: number
  /** This loan's monthly repayment. */
  repayment: number
  /** Every check result on the application, by kind. */
  checks: Map<VerificationResult["kind"], VerificationResult>
  isSme: boolean
  yearsInOperation: number
  /** The collateral's estimated value against the amount; 0 with none. */
  collateralCover: number
  guarantorCount: number
}

/** Repayments (this loan's and others') as a share of what's left after living costs; null when nothing's left. */
export function debtToIncome({ monthlyIncome, monthlyExpenses, existingRepayments, repayment }: LoanScoreInput) {
  const disposable = monthlyIncome - monthlyExpenses
  return disposable > 0 ? (repayment + existingRepayments) / disposable : null
}

/** Identity and screening: failed checks, a passed BVN, a bureau reporting arrears, a screening match. */
function checkFactors(checks: LoanScoreInput["checks"]): ScoreFactor[] {
  const results = [...checks.values()]
  const factors: ScoreFactor[] = []
  const failed = results.filter((result) => result.status === "failed")
  if (failed.length > 0) {
    factors.push({
      label: "Identity & KYC",
      points: -250,
      detail: `${failed.length} check${failed.length > 1 ? "s" : ""} failed`,
    })
  } else if (checks.get("bvn")?.status === "passed") {
    factors.push({ label: "Identity & KYC", points: 60, detail: "BVN, NIN and phone verified" })
  }
  const bureau = results.filter((result) => result.kind.startsWith("bureau_"))
  if (bureau.some((result) => result.status !== "passed")) {
    factors.push({ label: "Credit bureau", points: -90, detail: "Past-due facility reported by a bureau" })
  } else if (bureau.length > 0) {
    factors.push({ label: "Credit bureau", points: 70, detail: "Clean report from all bureaus" })
  }
  if (checks.get("pep_sanctions")?.status === "review") {
    factors.push({ label: "Screening", points: -120, detail: "Possible PEP match needs enhanced due diligence" })
  }
  return factors
}

/** Time in the work or business, collateral cover and guarantors. */
function profileFactors(input: LoanScoreInput): ScoreFactor[] {
  const factors: ScoreFactor[] = []
  const label = input.isSme ? "Business tenure" : "Time in work"
  if (input.yearsInOperation >= 3) factors.push({ label, points: 50, detail: `${input.yearsInOperation} years` })
  else if (input.yearsInOperation < 1) factors.push({ label, points: -60, detail: "Less than a year" })
  const cover = `${Math.round(input.collateralCover * 100)}% of the loan`
  if (input.collateralCover >= 1)
    factors.push({ label: "Collateral", points: 60, detail: `Collateral covers ${cover}` })
  else if (input.collateralCover > 0)
    factors.push({ label: "Collateral", points: 10, detail: `Collateral covers ${cover}` })
  if (input.guarantorCount === 0) factors.push({ label: "Guarantors", points: -50, detail: "No guarantor recorded" })
  return factors
}

/**
 * The transparent scorecard for a loans-API application: a base of 500 adjusted by affordability, the checks, time in
 * work or business, collateral and guarantors. Every adjustment is a reason the approver can read.
 */
export function scoreLoan(input: LoanScoreInput): ScoreResult {
  const dti = debtToIncome(input)
  const factors = [affordabilityFactor(dti), ...checkFactors(input.checks), ...profileFactors(input)]
  const failed = [...input.checks.values()].filter((result) => result.status === "failed").length
  return scoreFromFactors(factors, dti, failed)
}
