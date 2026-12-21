import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanOfferTemplateCreateResponseSchema } from "@/features/api/schemas/loans/offer-templates.schema"
import type {
  AddOfferTemplatesInput,
  LoanOfferTemplate,
  LoanOfferTemplateCreateResponse,
} from "@/features/api/types/loans/offer-templates.types"

/**
 * POST /api/v1/loans/{id}/offer-templates/: keeps files (uploaded first, purpose OFFER_TEMPLATE) on the application
 * as its offer letters. The credit admin only, at the CREDIT_ADMIN stage (403 otherwise, 409 once cancelled or
 * disbursed). A file already kept is 400.
 */
export async function addOfferTemplatesRequest({
  loanId,
  offer_templates,
}: AddOfferTemplatesInput): Promise<LoanOfferTemplate[]> {
  const { data } = await adminAxios.post<LoanOfferTemplateCreateResponse>(`/api/v1/loans/${loanId}/offer-templates/`, {
    offer_templates,
  })
  return loanOfferTemplateCreateResponseSchema.parse(data).data
}

/** Keeps offer letters on an application, then refreshes its saved letters and its trail. */
export function useAddOfferTemplates() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: addOfferTemplatesRequest,
    onSuccess: (_templates, { loanId }) => {
      void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_OFFER_TEMPLATES, loanId] })
      void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_ACTIVITY, loanId] })
    },
  })
}
