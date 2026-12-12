import { useQuery } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanCreditReportSchema } from "@/features/api/schemas/loans/loan-review.schema"
import type { LoanCreditReport } from "@/features/api/types/loans/loan-review.types"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { hasReachedStep, isIdentityCheckStage } from "@/features/applications/utils/loan-route"
import { getLoanCreditReport } from "@/mocks/handlers/loan-review"
import { mockRequest } from "@/mocks/transport"

/** When the application reached the identity check, where the bureaus are searched: its move there, else when booked. */
function reachedVerificationAt(loan: LoanDetail) {
  const move = loan.stage_actions.find((action) => isIdentityCheckStage(action.to_stage))
  return move?.created_at ?? loan.created_at
}

// Real backend: adminAxios.get(`/api/v1/loans/${loan.id}/credit-report/`), parsed with loanCreditReportSchema
/** The borrower's credit report from the bureaus; null until the application reaches the identity check. */
export function fetchLoanCreditReportRequest(loan: LoanDetail): Promise<LoanCreditReport> {
  const request = {
    loanId: loan.id,
    hasReachedVerification: hasReachedStep(loan, "identity"),
    pulledAt: reachedVerificationAt(loan),
  }
  return mockRequest(loanCreditReportSchema, ({ store }) => getLoanCreditReport(store, request))
}

/** An application's credit report. */
export function useLoanCreditReport(loan: LoanDetail) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_CREDIT_REPORT, loan.id, loan.stage],
    queryFn: () => fetchLoanCreditReportRequest(loan),
    staleTime: 5 * 60_000,
  })
}
