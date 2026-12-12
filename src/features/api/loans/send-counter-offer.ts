import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { counterOfferSentResponseSchema } from "@/features/api/schemas/loans/counter-offers.schema"
import type {
  CounterOfferRef,
  CounterOfferSent,
  CounterOfferSentResponse,
} from "@/features/api/types/loans/counter-offers.types"
import { onCounterOffersChanged } from "./on-counter-offers-changed"

/**
 * POST /api/v1/loans/{id}/counter-offers/{offer_id}/send/: emails a pending counter offer to the applicant with a new
 * one-time PIN and the link to answer it. A counter offer is sent once (409 after). The credit analyst, at CREDIT_ANALYST.
 * Outside production nothing is emailed and the PIN comes back instead.
 */
export async function sendCounterOfferRequest({ loanId, offerId }: CounterOfferRef): Promise<CounterOfferSent> {
  const { data } = await adminAxios.post<CounterOfferSentResponse>(
    `/api/v1/loans/${loanId}/counter-offers/${offerId}/send/`,
  )
  return counterOfferSentResponseSchema.parse(data).data
}

/** Sends a counter offer to the applicant. Failures go to the error modal. */
export function useSendCounterOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: sendCounterOfferRequest,
    onSuccess: (_sent, { loanId }) => onCounterOffersChanged(queryClient, loanId),
  })
}
