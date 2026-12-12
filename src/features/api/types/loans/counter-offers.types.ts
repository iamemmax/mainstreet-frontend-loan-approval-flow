import type { z } from "zod"
import type {
  counterOfferAnswerInputSchema,
  counterOfferAnswerResponseSchema,
  counterOfferAnswerSchema,
  counterOfferDeleteResponseSchema,
  counterOfferInputSchema,
  counterOfferListResponseSchema,
  counterOfferResponseSchema,
  counterOfferSchema,
  counterOfferSentResponseSchema,
} from "../../schemas/loans/counter-offers.schema"

export type CounterOffer = z.infer<typeof counterOfferSchema>

export type CounterOfferListResponse = z.infer<typeof counterOfferListResponseSchema>

export type CounterOfferResponse = z.infer<typeof counterOfferResponseSchema>

export type CounterOfferInput = z.infer<typeof counterOfferInputSchema>

export type CounterOfferSentResponse = z.infer<typeof counterOfferSentResponseSchema>

export type CounterOfferSent = CounterOfferSentResponse["data"]

export type CounterOfferDeleteResponse = z.infer<typeof counterOfferDeleteResponseSchema>

export type CounterOfferAnswerInput = z.infer<typeof counterOfferAnswerInputSchema>

export type CounterOfferAnswer = z.infer<typeof counterOfferAnswerSchema>

export type CounterOfferAnswerResponse = z.infer<typeof counterOfferAnswerResponseSchema>

/** One counter offer of one application. */
export interface CounterOfferRef {
  loanId: string
  offerId: string
}
