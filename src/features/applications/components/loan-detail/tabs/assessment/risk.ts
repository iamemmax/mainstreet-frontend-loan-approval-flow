import type { CreditScore } from "@/features/api/types/loans/loan-assessment.types"
import type { RiskRating } from "../../../../schemas/status"

/** The API's risk band ("LOW") as the rating the shared risk badge shows ("low"). */
export function riskRatingOf(band: CreditScore["risk_band"]): RiskRating {
  return band.toLowerCase() as Lowercase<CreditScore["risk_band"]>
}
