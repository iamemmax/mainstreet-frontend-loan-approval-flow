import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanStatementsResponseSchema } from "@/features/api/schemas/loans/loan-statements.schema"
import type {
  AddLoanStatementsInput,
  LoanStatements,
  LoanStatementsResponse,
} from "@/features/api/types/loans/loan-statements.types"
import { onStatementsChanged } from "./on-statements-changed"

/**
 * PATCH /api/v1/loans/{id}/statements/: adds statements already uploaded (purpose STATEMENT). At most
 * `max_statements` active (400 beyond), and a file already on the application is refused. Answers 202 with every
 * active statement; the new ones are read in the background. Only the relationship officer holding the application,
 * at RELATIONSHIP_OFFICER.
 */
export async function addLoanStatementsRequest({ id, statements }: AddLoanStatementsInput): Promise<LoanStatements> {
  const { data } = await adminAxios.patch<LoanStatementsResponse>(`/api/v1/loans/${id}/statements/`, { statements })
  return loanStatementsResponseSchema.parse(data).data
}

/** Adds statements to an application. Failures go to the error modal. */
export function useAddLoanStatements() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: addLoanStatementsRequest,
    onSuccess: (statements, { id }) => onStatementsChanged(queryClient, id, statements),
  })
}
