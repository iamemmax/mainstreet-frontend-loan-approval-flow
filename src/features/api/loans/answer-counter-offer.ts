import { useMutation } from "@tanstack/react-query"

import { adminTokenlessAxios } from "@/lib/axios"
import {
  counterOfferAnswerInputSchema,
  counterOfferAnswerResponseSchema,
} from "@/features/api/schemas/loans/counter-offers.schema"
import type {
  CounterOfferAnswer,
  CounterOfferAnswerInput,
  CounterOfferAnswerResponse,
} from "@/features/api/types/loans/counter-offers.types"

/**
 * POST /api/v1/counter-offers/respond/: the applicant accepts or declines the loan offer the final approval emailed
 * (with its counter offer, if one was sent), with the PIN from the email, without signing in. Accepting moves it to
 * disbursement; declining leaves it with the approver. The answer is final. A wrong PIN is 400; after 5 wrong PINs
 * every PIN is refused; 404 when nothing is waiting for an answer; 429 when tried too often.
 */
export async function answerCounterOfferRequest(input: CounterOfferAnswerInput): Promise<CounterOfferAnswer> {
  const body = counterOfferAnswerInputSchema.parse(input)
  const { data } = await adminTokenlessAxios.post<CounterOfferAnswerResponse>("/api/v1/counter-offers/respond/", body)
  return counterOfferAnswerResponseSchema.parse(data).data
}

/** Answers a loan offer. The page shows a failure itself, beside the form. */
export function useAnswerCounterOffer() {
  return useMutation({ mutationFn: answerCounterOfferRequest, meta: { handlesOwnErrors: true } })
}
