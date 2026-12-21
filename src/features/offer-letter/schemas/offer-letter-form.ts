import { z } from "zod"
import type { OfferLetter } from "../types/offer-letter"

/** A whole or decimal number as typed, separators allowed. */
function isNumber(value: string): boolean {
  return value.trim() !== "" && Number.isFinite(Number(value.replace(/,/g, "")))
}

const required = z.string().trim().min(1, "Required")

const feeSchema = z
  .object({
    label: z.string(),
    kind: z.enum(["percent", "amount", "text"]),
    value: z.string(),
  })
  .refine((fee) => fee.kind === "text" || fee.value === "" || isNumber(fee.value), {
    message: "Enter a number",
    path: ["value"],
  })

const instalmentSchema = z.object({
  dueDate: z.string().refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), "Pick a date"),
  principal: z.string().refine(isNumber, "Enter an amount"),
  interest: z.string().refine(isNumber, "Enter an amount"),
})

/** The offer letter editor: every part of the letter, checked only where a wrong value would misprint it. */
export const offerLetterFormSchema = z.object({
  date: required,
  reference: z.string(),
  borrowerName: required,
  borrowerBvn: z.string().regex(/^\d*$/, "Digits only"),
  contactLine: z.string(),
  address: z.string(),
  heading: required,
  intro: z.string(),
  applicationDate: z.string(),
  loanProduct: z.string().trim().min(1, "Choose a product"),
  facilityType: required,
  purpose: z.string(),
  amount: z.string().refine((value) => isNumber(value) && Number(value.replace(/,/g, "")) > 0, "Enter the amount"),
  tenor: z.string().refine((value) => /^\d+$/.test(value) && Number(value) >= 1, "At least 1"),
  tenorUnit: z.enum(["months", "days"]),
  interestRate: z.string().refine((value) => isNumber(value) && Number(value) <= 100, "A percent up to 100"),
  interestBasis: z.string(),
  sourceOfRepayment: z.string(),
  repaymentPattern: z.string(),
  amountPayableNote: z.string(),
  firstDueDate: z.string(),
  instalments: z.array(instalmentSchema),
  expiryDate: z.string(),
  fees: z.array(feeSchema),
  securities: z.string(),
  conditions: z.string(),
  clauses: z.string(),
  closing: z.string(),
  signatories: z.array(z.object({ name: z.string(), title: z.string(), signature: z.string() })),
  stamp: z.string(),
  watermark: z
    .object({
      kind: z.enum(["none", "bank", "text", "image"]),
      text: z.string(),
      image: z.string(),
      years: z.string().optional(),
      strength: z.enum(["light", "medium", "strong"]),
    })
    .refine((watermark) => watermark.kind !== "text" || watermark.text.trim() !== "", {
      message: "Enter the watermark's words",
      path: ["text"],
    })
    .refine((watermark) => watermark.kind !== "bank" || /^\d{1,3}$/.test(watermark.years ?? ""), {
      message: "Enter the years, e.g. 17",
      path: ["years"],
    })
    .refine((watermark) => watermark.kind !== "image" || watermark.image !== "", {
      message: "Upload an image, or choose another kind",
      path: ["image"],
    }),
}) satisfies z.ZodType<OfferLetter>
