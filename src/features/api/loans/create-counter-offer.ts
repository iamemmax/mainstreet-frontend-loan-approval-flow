import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { counterOfferInputSchema, counterOfferResponseSchema } from "@/features/api/schemas/loans/counter-offers.schema"
import type {
  CounterOffer,
  CounterOfferInput,
  CounterOfferResponse,
} from "@/features/api/types/loans/counter-offers.types"
import { onCounterOffersChanged } from "./on-counter-offers-changed"

/**
 * POST /api/v1/loans/{id}/counter-offers/: offers the applicant different terms, within the loan product's ranges.
 * A counter offer still pending is cancelled first. The credit analyst at ASSESSMENT or the head of credit at
 * APPROVAL only (403 otherwise, 409 at any other stage).
 */
export async function createCounterOfferRequest({
  loanId,
  input,
}: {
  loanId: string
  input: CounterOfferInput
}): Promise<CounterOffer> {
  const body = counterOfferInputSchema.parse(input)
  const { data } = await adminAxios.post<CounterOfferResponse>(`/api/v1/loans/${loanId}/counter-offers/`, body)
  return counterOfferResponseSchema.parse(data).data
}

/** Makes a counter offer. The form shows a failure itself, so the terms can be fixed and tried again. */
export function useCreateCounterOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createCounterOfferRequest,
    meta: { handlesOwnErrors: true },
    onSuccess: (_offer, { loanId }) => onCounterOffersChanged(queryClient, loanId),
  })
}
