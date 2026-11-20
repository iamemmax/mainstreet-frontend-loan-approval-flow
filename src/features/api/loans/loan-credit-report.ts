import { useQuery } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanCreditReportSchema } from "@/features/api/schemas/loans/loan-review.schema"
import { LOAN_STAGES } from "@/features/api/schemas/loans/loans.schema"
import type { LoanCreditReport } from "@/features/api/types/loans/loan-review.types"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { getLoanCreditReport } from "@/mocks/handlers/loan-review"
import { mockRequest } from "@/mocks/transport"

/** When the application reached verification, where the bureaus are searched: its move there, else when booked. */
function reachedVerificationAt(loan: LoanDetail) {
  const move = loan.stage_actions.find((action) => action.to_stage === "VERIFICATION")
  return move?.created_at ?? loan.created_at
}

// Real backend: adminAxios.get(`/api/v1/loans/${loan.id}/credit-report/`), parsed with loanCreditReportSchema
/** The borrower's credit report from the bureaus; null until the application reaches verification. */
export function fetchLoanCreditReportRequest(loan: LoanDetail): Promise<LoanCreditReport> {
  const request = {
    loanId: loan.id,
    hasReachedVerification: LOAN_STAGES.indexOf(loan.stage) >= LOAN_STAGES.indexOf("VERIFICATION"),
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
