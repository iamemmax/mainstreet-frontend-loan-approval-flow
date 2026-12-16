import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { loanAccess, type LoanAccess } from "../utils/loan-access"
import { useSupervisorAssessed } from "./use-supervisor-assessed"

/** What the signed-in user may do to this application: only the role of its current stage may act on it. */
export function useLoanAccess(loan: LoanDetail): LoanAccess {
  const {
    authState: { user },
  } = useAuth()
  const supervisorAssesses = useSupervisorAssessed(loan)
  return loanAccess(loan, user, { supervisorAssesses })
}
