import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { counterOfferListResponseSchema } from "@/features/api/schemas/loans/counter-offers.schema"
import type { CounterOffer, CounterOfferListResponse } from "@/features/api/types/loans/counter-offers.types"

/**
 * GET /api/v1/loans/{id}/counter-offers/: the application's counter offers, newest first (cancelled ones included,
 * deleted ones not). Relationship officers see only the applications they booked (403 otherwise).
 */
export async function fetchCounterOffersRequest(loanId: string): Promise<CounterOffer[]> {
  const { data } = await adminAxios.get<CounterOfferListResponse>(`/api/v1/loans/${loanId}/counter-offers/`)
  return counterOfferListResponseSchema.parse(data).data
}

/** An application's counter offers. A failed load shows on the page itself, with a retry. */
export function useCounterOffers(loanId: string, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_COUNTER_OFFERS, loanId],
    queryFn: () => fetchCounterOffersRequest(loanId),
    staleTime: 30_000,
    enabled,
  })
}
