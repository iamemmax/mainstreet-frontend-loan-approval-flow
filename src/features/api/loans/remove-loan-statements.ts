import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanStatementsResponseSchema } from "@/features/api/schemas/loans/loan-statements.schema"
import type {
  LoanStatements,
  LoanStatementsResponse,
  RemoveLoanStatementsInput,
} from "@/features/api/types/loans/loan-statements.types"
import { onStatementsChanged } from "./on-statements-changed"

/**
 * POST /api/v1/loans/{id}/statements/remove/: removes active statements. They're kept, inactive, and no longer
 * counted; at least one must be left (400). Answers 202 with the statements left. Only the relationship officer
 * holding the application, at RELATIONSHIP_OFFICER.
 */
export async function removeLoanStatementsRequest({
  id,
  statementIds,
}: RemoveLoanStatementsInput): Promise<LoanStatements> {
  const { data } = await adminAxios.post<LoanStatementsResponse>(`/api/v1/loans/${id}/statements/remove/`, {
    statement_ids: statementIds,
  })
  return loanStatementsResponseSchema.parse(data).data
}

/** Removes statements from an application. Failures go to the error modal. */
export function useRemoveLoanStatements() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: removeLoanStatementsRequest,
    onSuccess: (statements, { id }) => onStatementsChanged(queryClient, id, statements),
  })
}
