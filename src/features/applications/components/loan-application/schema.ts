import type { FieldPath } from "react-hook-form"
import { z } from "zod"
import { COLLATERAL_TYPES, RECORD_OWNERS } from "@/features/api/schemas/loans/loans.schema"
import { storedFileSchema } from "@/features/api/schemas/uploads/uploads.schema"

/**
 * The loan application form. Field names follow POST /loans/ so the request is a straight copy; amounts and
 * counts are kept as typed digits until then. Messages are written for the relationship officer.
 */

/** Guarantors the API takes on one application. */
export const GUARANTOR_RANGE = { min: 2, max: 4 } as const

const PHONE = /^\+?\d{7,15}$/
/** Blank, or 5–30 letters, digits or dashes: an ID number or a driver's licence. */
const OPTIONAL_ID_NUMBER = /^([A-Za-z0-9-]{5,30})?$/
const ACCOUNT_NUMBER = /^\d{10}$/

const required = (message: string, max = 150) =>
  z.string().trim().min(1, message).max(max, `Keep it under ${max} characters`)
/** A BVN or NIN: 11 digits, in full. */
const elevenDigits = (label: string) => z.string().regex(/^\d{11}$/, `${label} must be 11 digits`)
/** Whole naira as typed digits, above zero. */
const naira = (message: string) =>
  z
    .string()
    .regex(/^\d+$/, message)
    .refine((value) => Number(value) > 0, message)
/** An ISO date (from a date input) in the past. */
const pastDate = (message: string) =>
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, message)
    .refine((value) => new Date(value) < new Date(), "Must be in the past")

/** The fields every person on the application shares: the applicant's contact details, a guarantor's, next of kin's. */
const contactFields = {
  first_name: required("Enter the first name"),
  /** From the BVN record; empty when none. */
  middle_name: z.string().trim().max(150, "Keep it under 150 characters"),
  last_name: required("Enter the last name"),
  email: z.email("Enter a valid email"),
  phone: z.string().regex(PHONE, "Enter a phone number, digits only"),
  date_of_birth: pastDate("Enter the date of birth"),
  address: required("Enter the address", 255),
  /** Optional: any government ID. */
  id_number: z.string().regex(OPTIONAL_ID_NUMBER, "5–30 letters or digits"),
}

/**
 * The API id of a record on the application being edited; absent for a new record. Not called `id`, which
 * useFieldArray uses for its own keys.
 */
const recordId = { record_id: z.string().optional() }

/** A guarantor or the next of kin. */
export const relatedPersonSchema = z.object({
  ...recordId,
  ...contactFields,
  bvn: elevenDigits("BVN"),
  nin: elevenDigits("NIN"),
  occupation: required("Enter the occupation"),
  monthly_income: naira("Enter the monthly income"),
  relationship_to_applicant: required("Choose the relationship", 100),
})

/** Who owns a collateral or document: the borrower, or a guarantor by position. */
const ownedFields = {
  owner: z.enum(RECORD_OWNERS),
  /** The guarantor's position in `guarantors`; null for the borrower. */
  guarantor: z.number().int().nullable(),
}

export const collateralSchema = z
  .object({
    ...recordId,
    ...ownedFields,
    collateral_type: z.enum(COLLATERAL_TYPES, "Choose the type"),
    name: required("Name the collateral"),
    description: z.string().trim(),
    estimated_value: naira("Enter the estimated value"),
    /** Optional. */
    minimum_estimated_value: z.string().regex(/^\d*$/, "Digits only"),
    documents: z.array(storedFileSchema),
  })
  .superRefine((item, ctx) => {
    if (item.minimum_estimated_value && Number(item.minimum_estimated_value) > Number(item.estimated_value)) {
      ctx.addIssue({ code: "custom", path: ["minimum_estimated_value"], message: "Can't be more than the estimate" })
    }
  })

export const documentSchema = z.object({
  ...recordId,
  ...ownedFields,
  description: required("Say what the document is", 255),
  file: storedFileSchema.nullable().refine((file) => Boolean(file), "Upload the file"),
})

export const loanApplicationFormSchema = z
  .object({
    /** Only picks which products are offered; the API reads it from the product. */
    segment: z.enum(["RETAIL", "SME"]),
    loan: z.object({
      loan_product_id: z.string().min(1, "Choose a product"),
      amount: naira("Enter the amount"),
      tenor_months: z.string().regex(/^\d+$/, "Enter the tenor in months"),
      purpose: required("Say what the loan is for", 2000),
    }),
    loan_applicant: z.object({
      ...contactFields,
      account_number: z.string().regex(ACCOUNT_NUMBER, "Account number must be 10 digits"),
      account_name: required("Enter the account name"),
      bvn: elevenDigits("BVN"),
      nin: elevenDigits("NIN"),
      /** Optional. */
      drivers_license_number: z.string().regex(OPTIONAL_ID_NUMBER, "5–30 letters or digits"),
      sector_id: z.string().min(1, "Choose the sector"),
      type_of_work_id: z.string().min(1, "Choose the type of work"),
      rc_number: z.string().trim().max(20, "Keep it under 20 characters"),
      tin_number: z.string().trim().max(20, "Keep it under 20 characters"),
      years_in_operation: z
        .string()
        .regex(/^\d+$/, "Enter the number of years")
        .refine((years) => Number(years) <= 200, "At most 200"),
      state: required("Enter the state", 50),
      registered_address: z.string().trim().max(255, "Keep it under 255 characters"),
      business_address: required("Enter the business address", 255),
    }),
    next_of_kin: relatedPersonSchema,
    guarantors: z
      .array(relatedPersonSchema)
      .min(GUARANTOR_RANGE.min, `Add at least ${GUARANTOR_RANGE.min} guarantors`)
      .max(GUARANTOR_RANGE.max, `Add at most ${GUARANTOR_RANGE.max} guarantors`),
    collaterals: z.array(collateralSchema),
    documents: z.array(documentSchema),
    statements: z.array(storedFileSchema),
  })
  .superRefine((values, ctx) => {
    // The same person can't stand as guarantor twice.
    values.guarantors.forEach((guarantor, index) => {
      if (values.guarantors.slice(0, index).some((other) => other.bvn === guarantor.bvn)) {
        ctx.addIssue({ code: "custom", path: ["guarantors", index, "bvn"], message: "Already a guarantor" })
      }
    })
    // The API needs collateral from both sides.
    if (!values.collaterals.some((item) => item.owner === "BORROWER")) {
      ctx.addIssue({ code: "custom", path: ["collaterals"], message: "Add at least one collateral from the borrower" })
    } else if (!values.collaterals.some((item) => item.owner === "GUARANTOR")) {
      ctx.addIssue({ code: "custom", path: ["collaterals"], message: "Add at least one collateral from a guarantor" })
    }
    checkGuarantorOwners(values.collaterals, values.guarantors.length, "collaterals", ctx)
    checkGuarantorOwners(values.documents, values.guarantors.length, "documents", ctx)
  })

/** Every guarantor-owned item must name one of the guarantors on the form. */
function checkGuarantorOwners(
  items: { owner: string; guarantor: number | null }[],
  guarantorCount: number,
  list: "collaterals" | "documents",
  ctx: z.RefinementCtx,
) {
  items.forEach((item, index) => {
    const named = item.guarantor !== null && item.guarantor < guarantorCount
    if (item.owner === "GUARANTOR" && !named) {
      ctx.addIssue({ code: "custom", path: [list, index, "guarantor"], message: "Choose which guarantor" })
    }
  })
}

export type LoanApplicationFormValues = z.infer<typeof loanApplicationFormSchema>
export type RelatedPersonValues = z.infer<typeof relatedPersonSchema>
export type CollateralValues = z.infer<typeof collateralSchema>
export type DocumentValues = z.infer<typeof documentSchema>
export type LoanApplicationField = FieldPath<LoanApplicationFormValues>

export const emptyPerson = (): RelatedPersonValues => ({
  first_name: "",
  middle_name: "",
  last_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  address: "",
  id_number: "",
  bvn: "",
  nin: "",
  occupation: "",
  monthly_income: "",
  relationship_to_applicant: "",
})

export const emptyCollateral = (): CollateralValues => ({
  owner: "BORROWER",
  guarantor: null,
  // Chosen by the officer; the schema rejects the empty value.
  collateral_type: "" as CollateralValues["collateral_type"],
  name: "",
  description: "",
  estimated_value: "",
  minimum_estimated_value: "",
  documents: [],
})

export const emptyDocument = (): DocumentValues => ({
  owner: "BORROWER",
  guarantor: null,
  description: "",
  file: null,
})

/** A blank application: two empty guarantors, as the API needs at least two, and one collateral to start from. */
export function blankApplication(): LoanApplicationFormValues {
  return {
    segment: "RETAIL",
    loan: { loan_product_id: "", amount: "", tenor_months: "", purpose: "" },
    loan_applicant: {
      first_name: "",
      middle_name: "",
      last_name: "",
      email: "",
      phone: "",
      date_of_birth: "",
      address: "",
      id_number: "",
      account_number: "",
      account_name: "",
      bvn: "",
      nin: "",
      drivers_license_number: "",
      sector_id: "",
      type_of_work_id: "",
      rc_number: "",
      tin_number: "",
      years_in_operation: "",
      state: "",
      registered_address: "",
      business_address: "",
    },
    next_of_kin: emptyPerson(),
    guarantors: Array.from({ length: GUARANTOR_RANGE.min }, emptyPerson),
    collaterals: [emptyCollateral()],
    documents: [],
    statements: [],
  }
}
