import { useMutation, useQueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanCommentInputSchema, loanCommentListSchema } from "@/features/api/schemas/loans/loan-review.schema"
import type { CommentAuthor, LoanComment, LoanCommentInput } from "@/features/api/types/loans/loan-review.types"
import { addLoanComment } from "@/mocks/handlers/loan-review"
import { mockRequest } from "@/mocks/transport"

interface PostLoanCommentInput {
  loanId: string
  /** The signed-in API user; the real API takes them from the token. */
  author: CommentAuthor
  input: LoanCommentInput
}

// Real backend: adminAxios.post(`/api/v1/loans/${loanId}/comments/`, input), parsed with loanCommentListSchema
/** Leaves a comment on an application for everyone working on it. */
export function postLoanCommentRequest({ loanId, author, input }: PostLoanCommentInput): Promise<LoanComment[]> {
  const body = loanCommentInputSchema.parse(input)
  return mockRequest(loanCommentListSchema, ({ store }) => addLoanComment(store, loanId, author, body.body))
}

/** Posts a comment. Failures go to the error modal. */
export function usePostLoanComment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: postLoanCommentRequest,
    onSuccess: (comments, { loanId }) => {
      queryClient.setQueryData([...QUERY_KEYS.FETCH_LOAN_COMMENTS, loanId], comments)
    },
  })
}
