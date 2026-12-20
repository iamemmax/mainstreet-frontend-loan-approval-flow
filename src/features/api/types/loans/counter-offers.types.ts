import type { z } from "zod"
import type {
  counterOfferDeleteResponseSchema,
  counterOfferInputSchema,
  counterOfferListResponseSchema,
  counterOfferResponseSchema,
  counterOfferSchema,
} from "../../schemas/loans/counter-offers.schema"

export type CounterOffer = z.infer<typeof counterOfferSchema>

export type CounterOfferListResponse = z.infer<typeof counterOfferListResponseSchema>

export type CounterOfferResponse = z.infer<typeof counterOfferResponseSchema>

export type CounterOfferInput = z.infer<typeof counterOfferInputSchema>

export type CounterOfferDeleteResponse = z.infer<typeof counterOfferDeleteResponseSchema>

/** One counter offer of one application. */
export interface CounterOfferRef {
  loanId: string
  offerId: string
}
