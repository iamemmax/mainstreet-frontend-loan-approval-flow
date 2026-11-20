import { useQuery } from "@tanstack/react-query"
import { QUERY_KEYS } from "@/features/api/query-keys"
import type { IdentityCheckResult } from "../components/loan-detail/tabs/verification/identity-checks"

/**
 * This session's identity check results for an application, with the API's messages. The API saves only whether each
 * check passed, so the detail lives here; it's filled in when checks run and never fetched.
 */
export function useLoanIdentityResults(loanId: string) {
  const { data } = useQuery<IdentityCheckResult[]>({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_IDENTITY_RESULTS, loanId],
    queryFn: () => [],
    enabled: false,
    initialData: [],
  })
  return data
}
