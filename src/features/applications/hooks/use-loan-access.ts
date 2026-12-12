import { useAuth } from "@/features/auth/hooks/AuthContext"
import type { LoanListItem } from "@/features/api/types/loans/loans.types"
import { loanAccess, type LoanAccess } from "../utils/loan-access"

/** What the signed-in user may do to this application: only the role of its current stage may act on it. */
export function useLoanAccess(
  loan: Pick<LoanListItem, "stage" | "status" | "relationship_officer" | "credit_analyst">,
): LoanAccess {
  const {
    authState: { user },
  } = useAuth()
  return loanAccess(loan, user)
}
