import type { FieldPath } from "react-hook-form"
import { z } from "zod"
import { COLLATERAL_TYPES, RECORD_OWNERS } from "@/features/api/schemas/loans/loans.schema"
import { storedFileSchema } from "@/features/api/schemas/uploads/uploads.schema"
import { collateralCover } from "../../utils/collateral-cover"
import { isRealEstate, isShortMapLink, parseCoordinates } from "../../utils/coordinates"
import { DOCUMENT_TYPES } from "../../utils/document-types"
import { formatNaira, nairaToKobo } from "@/lib/format/money"

/**
 * The loan application form. Field names follow POST /loans/ so the request is a straight copy; amounts and
 * counts are kept as typed digits until then. Messages are written for the relationship officer.
 */

/** Guarantors the API takes on one application: none at all, or up to four. */
export const GUARANTOR_RANGE = { min: 0, max: 4 } as const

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
/** At most `max` characters, blank allowed. */
const optional = (max: number) => z.string().trim().max(max, `Keep it under ${max} characters`)
/** An ISO date (from a date input) in the past. */
const pastDate = (message: string) =>
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, message)
    .refine((value) => new Date(value) < new Date(), "Must be in the past")

/** The applicant's contact details. */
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

/**
 * A guarantor. Guarantors are optional, but one who is added needs every detail the API asks for (GuarantorInRequest):
 * only the middle name and ID number may be left blank.
 */
export const guarantorSchema = z.object({
  ...recordId,
  ...contactFields,
  bvn: elevenDigits("BVN"),
  nin: elevenDigits("NIN"),
  occupation: required("Enter their occupation"),
  /** Whole naira as typed digits. */
  monthly_income: naira("Enter their monthly income"),
  relationship_to_applicant: required("Choose how they know the applicant", 100),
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
    /** Real estate only: where the property is. */
    address: optional(255),
    /** Real estate only: "lat, lng" or a Google Maps link, as pasted; sent as latitude and longitude. */
    location: z.string().trim(),
    documents: z.array(storedFileSchema),
  })
  .superRefine((item, ctx) => {
    checkLocation(item, ctx)
    if (item.minimum_estimated_value && Number(item.minimum_estimated_value) > Number(item.estimated_value)) {
      ctx.addIssue({ code: "custom", path: ["minimum_estimated_value"], message: "Can't be more than the estimate" })
    }
  })

/** Real estate needs its address; a location, when given, must be one the map can show. */
function checkLocation(item: { collateral_type: string; address: string; location: string }, ctx: z.RefinementCtx) {
  if (!isRealEstate(item.collateral_type)) return
  if (!item.address) ctx.addIssue({ code: "custom", path: ["address"], message: "Enter the property's address" })
  if (!item.location || parseCoordinates(item.location)) return
  const message = isShortMapLink(item.location)
    ? "Short links can't be read. Open it and copy the full link, or the coordinates"
    : "Paste a Google Maps link, or coordinates such as 6.5244, 3.3792"
  ctx.addIssue({ code: "custom", path: ["location"], message })
}

export const documentSchema = z
  .object({
    ...recordId,
    ...ownedFields,
    document_type: z.enum(DOCUMENT_TYPES, "Choose the type of document"),
    /** A note on the document; required only for "Other", where it says what the document is. */
    description: optional(200),
    file: storedFileSchema.nullable().refine((file) => Boolean(file), "Upload the file"),
  })
  .superRefine((document, ctx) => {
    if (document.document_type === "Other" && !document.description) {
      ctx.addIssue({ code: "custom", path: ["description"], message: "Say what the document is" })
    }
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
    guarantors: z
      .array(guarantorSchema)
      .min(GUARANTOR_RANGE.min, `Add at least ${GUARANTOR_RANGE.min} guarantors`)
      .max(GUARANTOR_RANGE.max, `Add at most ${GUARANTOR_RANGE.max} guarantors`),
    collaterals: z.array(collateralSchema),
    documents: z.array(documentSchema),
    statements: z.array(storedFileSchema),
  })
  .superRefine((values, ctx) => {
    // The same person can't stand as guarantor twice.
    values.guarantors.forEach((guarantor, index) => {
      if (!guarantor.bvn) return
      if (values.guarantors.slice(0, index).some((other) => other.bvn === guarantor.bvn)) {
        ctx.addIssue({ code: "custom", path: ["guarantors", index, "bvn"], message: "Already a guarantor" })
      }
    })
    checkCollateralCover(values.collaterals, values.loan.amount, ctx)
    checkCollateralOwners(values.collaterals, values.guarantors.length, ctx)
    checkGuarantorOwners(values.collaterals, values.guarantors.length, "collaterals", ctx)
    checkGuarantorOwners(values.documents, values.guarantors.length, "documents", ctx)
  })

/**
 * One collateral is enough when its forced-sale value covers the loan; when it doesn't, the officer adds more until
 * they do together. Checked once the loan amount is known.
 */
function checkCollateralCover(
  collaterals: { estimated_value: string; minimum_estimated_value: string }[],
  loanAmount: string,
  ctx: z.RefinementCtx,
) {
  if (collaterals.length === 0) {
    ctx.addIssue({ code: "custom", path: ["collaterals"], message: "Add collateral that covers the loan" })
    return
  }
  const cover = collateralCover(collaterals, loanAmount)
  if (cover.loan === 0 || cover.isCovered) return
  const shortfall = formatNaira(nairaToKobo(cover.shortfall))
  ctx.addIssue({
    code: "custom",
    path: ["collaterals"],
    message: `The collateral falls ${shortfall} short of the loan. Add another item to cover it.`,
  })
}

/**
 * The API needs at least one collateral of the borrower's, and one of a guarantor's when there are guarantors.
 * Checked only once there is collateral; with none, the cover check already asks for some.
 */
function checkCollateralOwners(collaterals: { owner: string }[], guarantorCount: number, ctx: z.RefinementCtx) {
  if (collaterals.length === 0) return
  if (!collaterals.some((item) => item.owner === "BORROWER")) {
    ctx.addIssue({ code: "custom", path: ["collaterals"], message: "Add at least one collateral of the applicant's" })
    return
  }
  if (guarantorCount > 0 && !collaterals.some((item) => item.owner === "GUARANTOR")) {
    ctx.addIssue({
      code: "custom",
      path: ["collaterals"],
      message: "With guarantors, add at least one collateral of a guarantor's",
    })
  }
}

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
export type GuarantorValues = z.infer<typeof guarantorSchema>
export type CollateralValues = z.infer<typeof collateralSchema>
export type DocumentValues = z.infer<typeof documentSchema>
export type LoanApplicationField = FieldPath<LoanApplicationFormValues>

export const emptyGuarantor = (): GuarantorValues => ({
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
  address: "",
  location: "",
  documents: [],
})

export const emptyDocument = (): DocumentValues => ({
  owner: "BORROWER",
  guarantor: null,
  // Chosen by the officer; the schema rejects the empty value.
  document_type: "" as DocumentValues["document_type"],
  description: "",
  file: null,
})

/** A blank application: no guarantors, as they're optional, and one collateral to start from. */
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
    guarantors: [],
    collaterals: [emptyCollateral()],
    documents: [],
    statements: [],
  }
}
