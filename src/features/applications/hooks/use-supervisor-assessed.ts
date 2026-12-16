import { useSystemConstants } from "@/features/api/constants/system-constants"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { hasReachedSupervisor, isSupervisorAssessed } from "../utils/loan-route"

/**
 * True when the branch supervisor does this application's assessment instead of the credit analyst, because its
 * amount is within the system's assessment amount. The system constants are only asked for once it has reached them.
 * False while the application is still loading.
 */
export function useSupervisorAssessed(loan: LoanDetail | undefined): boolean {
  const reachedSupervisor = loan !== undefined && hasReachedSupervisor(loan)
  const { data: constants } = useSystemConstants({ enabled: reachedSupervisor })
  if (!loan || !reachedSupervisor) return false
  return isSupervisorAssessed(loan, constants?.head_retail_loan_assessment_amount)
}
