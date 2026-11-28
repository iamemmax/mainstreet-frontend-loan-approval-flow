import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { counterOfferDeleteResponseSchema } from "@/features/api/schemas/loans/counter-offers.schema"
import type { CounterOfferDeleteResponse, CounterOfferRef } from "@/features/api/types/loans/counter-offers.types"
import { onCounterOffersChanged } from "./on-counter-offers-changed"

/**
 * DELETE /api/v1/loans/{id}/counter-offers/{offer_id}/: deletes a pending counter offer (its PIN stops working).
 * Accepted, rejected or cancelled ones stay as history (409).
 */
export async function deleteCounterOfferRequest({ loanId, offerId }: CounterOfferRef): Promise<void> {
  const { data } = await adminAxios.delete<CounterOfferDeleteResponse>(
    `/api/v1/loans/${loanId}/counter-offers/${offerId}/`,
  )
  counterOfferDeleteResponseSchema.parse(data)
}

/** Deletes a pending counter offer. Failures go to the error modal. */
export function useDeleteCounterOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteCounterOfferRequest,
    onSuccess: (_result, { loanId }) => onCounterOffersChanged(queryClient, loanId),
  })
}
