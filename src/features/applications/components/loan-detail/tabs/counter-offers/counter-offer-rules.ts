import { z } from "zod"
import type { Tone } from "@/components/shared/tone"
import type { LoanProduct } from "@/features/api/types/loan-products/loan-products.types"
import type { CounterOffer } from "@/features/api/types/loans/counter-offers.types"
import { formatNaira, nairaToKobo } from "@/lib/format/money"

/** Each status's badge colour. */
export const COUNTER_OFFER_TONE: Record<CounterOffer["status"], Tone> = {
  PENDING: "warning",
  ACCEPTED: "success",
  REJECTED: "danger",
  CANCELLED: "neutral",
}

/**
 * Why the head of credit can't send the application on to final approval yet, or null when they can. The API holds it at
 * offer while the latest counter offer (the list is newest first) isn't accepted; with none, nothing holds it.
 */
export function counterOfferHold(offers: CounterOffer[]): string | null {
  const latest = offers[0]
  if (!latest || latest.status === "ACCEPTED" || latest.status === "CANCELLED") return null
  if (latest.status === "REJECTED") {
    return "The applicant declined the counter offer. Make a new one, or return the application."
  }
  if (!latest.sent) return "Send the counter offer, and wait for the applicant to accept it, before sending this on."
  return "Waiting for the applicant to accept the counter offer before this can go to final approval."
}

/** A naira decimal from the API as a display amount, e.g. "1000000.00" → "₦1,000,000". */
export function nairaText(amount: string) {
  return formatNaira(nairaToKobo(Number(amount)))
}

/** The counter-offer form's values: whole naira and months as typed digits, the rate as typed. */
export interface CounterOfferFormValues {
  amount: string
  tenor_months: string
  interest_rate: string
  comment: string
}

/** The form's checks, including the loan product's amount and tenor ranges once the product has loaded. */
export function counterOfferFormSchema(product: LoanProduct | undefined) {
  return z
    .object({
      amount: z.string().min(1, "Enter the amount"),
      tenor_months: z.string().min(1, "Enter the tenor"),
      interest_rate: z.string().regex(/^\d{1,3}(\.\d{1,2})?$/, "Enter a monthly rate such as 3.50"),
      comment: z.string().max(2000, "Keep it under 2,000 characters"),
    })
    .superRefine((values, ctx) => {
      if (!product) return
      const amount = Number(values.amount)
      if (amount < Number(product.min_amount) || amount > Number(product.max_amount)) {
        ctx.addIssue({
          code: "custom",
          path: ["amount"],
          message: `${product.name} lends ${nairaText(product.min_amount)} to ${nairaText(product.max_amount)}`,
        })
      }
      const tenor = Number(values.tenor_months)
      if (tenor < product.min_tenor_months || tenor > product.max_tenor_months) {
        ctx.addIssue({
          code: "custom",
          path: ["tenor_months"],
          message: `${product.min_tenor_months} to ${product.max_tenor_months} months for ${product.name}`,
        })
      }
    })
}
