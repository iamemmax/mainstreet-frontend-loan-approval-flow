import { z } from "zod"
import { responseFields } from "../common/response.schema"
import { userSummarySchema } from "../common/summary.schema"
import { applicantResponseSchema } from "./loans.schema"

export const COUNTER_OFFER_STATUSES = ["PENDING", "ACCEPTED", "REJECTED", "CANCELLED"] as const
export const counterOfferStatusSchema = z.enum(COUNTER_OFFER_STATUSES)

/** A counter offer on an application (CounterOfferOut): different terms for the applicant to accept or decline. */
export const counterOfferSchema = z.object({
  id: z.string(),
  /** Naira, as a decimal string, e.g. "1000000.00". */
  amount: z.string(),
  tenor_months: z.number().int(),
  /** Percent a month, flat, e.g. "3.50". */
  interest_rate: z.string(),
  /** Naira a month: amount / tenor + amount × rate. */
  monthly_repayment: z.string(),
  /** Shown to the applicant in the email. */
  comment: z.string(),
  status: counterOfferStatusSchema,
  status_label: z.string(),
  /** Emailed to the applicant with the final approval's loan offer. */
  sent: z.boolean(),
  /** ISO date-time. */
  sent_at: z.string().nullable(),
  sent_by: userSummarySchema.nullable(),
  /** ISO date-time the applicant answered. */
  responded_at: z.string().nullable(),
  created_by: userSummarySchema.nullable(),
  updated_by: userSummarySchema.nullable(),
  /** ISO date-time. */
  created_at: z.string(),
  updated_at: z.string(),
})

/** GET /loans/{id}/counter-offers/: newest first, cancelled ones included. */
export const counterOfferListResponseSchema = z.object({ ...responseFields, data: z.array(counterOfferSchema) })

/** POST /loans/{id}/counter-offers/ and GET one. */
export const counterOfferResponseSchema = z.object({ ...responseFields, data: counterOfferSchema })

/** POST /loans/{id}/counter-offers/ body (CounterOfferIn). The terms must fit the loan product. */
export const counterOfferInputSchema = z.object({
  /** Naira, as a decimal string. */
  amount: z.string(),
  tenor_months: z.number().int().min(1).max(600),
  /** Percent a month, flat. */
  interest_rate: z.string(),
  /** Shown to the applicant in the email. */
  comment: z.string().trim().max(2000, "Keep it under 2,000 characters"),
})

/** DELETE /loans/{id}/counter-offers/{offer_id}/ */
export const counterOfferDeleteResponseSchema = z.object({ ...responseFields, data: z.null().optional() })

export const COUNTER_OFFER_ANSWERS = ["accept", "decline"] as const

/** POST /counter-offers/respond/ body: the applicant's answer to the loan offer, without signing in. */
export const counterOfferAnswerInputSchema = z.object({
  /** The loan id from the email. */
  loan_id: z.string().trim().min(1, "Enter the loan ID from your email"),
  /** The PIN from the email. */
  pin: z
    .string()
    .trim()
    .regex(/^[0-9]{4,10}$/, "Enter the PIN from your email"),
  status: z.enum(COUNTER_OFFER_ANSWERS),
})

/** What the applicant sees after answering the loan offer (LoanOfferAnswerOut). */
export const counterOfferAnswerSchema = z.object({
  /** e.g. LA-20261113-0001. */
  reference: z.string(),
  /** Naira, as a decimal string: the counter offer's amount when one was sent, else the amount applied for. */
  amount: z.string(),
  tenor_months: z.number().int(),
  /** Percent a month, flat. */
  interest_rate: z.string(),
  /** Whether the terms are a counter offer's. */
  counter_offer: z.boolean(),
  applicant_response: applicantResponseSchema,
  applicant_response_label: z.string(),
  /** ISO date-time. */
  applicant_responded_at: z.string().nullable(),
})

/** POST /counter-offers/respond/ */
export const counterOfferAnswerResponseSchema = z.object({ ...responseFields, data: counterOfferAnswerSchema })
