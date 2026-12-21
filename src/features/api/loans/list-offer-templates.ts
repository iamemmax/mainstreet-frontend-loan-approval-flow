import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanOfferTemplateListResponseSchema } from "@/features/api/schemas/loans/offer-templates.schema"
import type { LoanOfferTemplate, LoanOfferTemplateListResponse } from "@/features/api/types/loans/offer-templates.types"

/**
 * GET /api/v1/loans/{id}/offer-templates/: the offer letters kept on the application, oldest first. Anyone who
 * may view the application can list them.
 */
export async function fetchOfferTemplatesRequest(loanId: string): Promise<LoanOfferTemplate[]> {
  const { data } = await adminAxios.get<LoanOfferTemplateListResponse>(`/api/v1/loans/${loanId}/offer-templates/`)
  return loanOfferTemplateListResponseSchema.parse(data).data
}

/** An application's saved offer letters. */
export function useOfferTemplates(loanId: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_OFFER_TEMPLATES, loanId],
    queryFn: () => fetchOfferTemplatesRequest(loanId),
    staleTime: 60_000,
  })
}
