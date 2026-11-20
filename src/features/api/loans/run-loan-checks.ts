import { useMutation, useQueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanCheckListSchema, runLoanChecksInputSchema } from "@/features/api/schemas/loans/loan-review.schema"
import type { LoanCheck, RunLoanChecksInput } from "@/features/api/types/loans/loan-review.types"
import { runLoanChecks } from "@/mocks/handlers/loan-review"
import { mockRequest } from "@/mocks/transport"

// Real backend: adminAxios.post(`/api/v1/loans/${id}/checks/run/`, { pin }), parsed with loanCheckListSchema
/**
 * Runs every outstanding identity, bureau and screening check. Credit managers only, while the application is at
 * verification, confirmed with their PIN.
 */
export function runLoanChecksRequest(input: RunLoanChecksInput): Promise<LoanCheck[]> {
  const body = runLoanChecksInputSchema.parse(input)
  return mockRequest(loanCheckListSchema, ({ store, session }) => runLoanChecks(store, session, body), {
    permission: "verification:run",
  })
}

/** Runs an application's checks. Failures (a wrong PIN, say) go to the PIN dialog or the error modal. */
export function useRunLoanChecks() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: runLoanChecksRequest,
    onSuccess: (checks, { loan_id }) => {
      queryClient.setQueryData([...QUERY_KEYS.FETCH_LOAN_CHECKS, loan_id], checks)
    },
  })
}
