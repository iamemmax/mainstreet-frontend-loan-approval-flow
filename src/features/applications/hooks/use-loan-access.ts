import { useAuth } from "@/features/auth/hooks/AuthContext"
import { loanAccess, type LoanAccess } from "../utils/loan-access"

/** What the signed-in user may do to this application: only the role of its current stage may act on it. */
export function useLoanAccess(loan: Parameters<typeof loanAccess>[0]): LoanAccess {
  const {
    authState: { user },
  } = useAuth()
  return loanAccess(loan, user)
}
