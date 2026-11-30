import { z } from "zod"
import { pageFields, responseFields } from "../common/response.schema"
import { auditFields, branchSummarySchema, recordSummarySchema, userSummarySchema } from "../common/summary.schema"
import { identitySchema } from "../identities/identities.schema"
import { fileOutSchema, storedFileSchema } from "../uploads/uploads.schema"

export const LOAN_STATUSES = ["ACTIVE", "CANCELLED"] as const
export const loanStatusSchema = z.enum(LOAN_STATUSES)

export const LOAN_STATUS_LABELS: Record<(typeof LOAN_STATUSES)[number], string> = {
  ACTIVE: "Active",
  CANCELLED: "Cancelled",
}

/**
 * Where an application is in the approval flow, in order, as the backend's LoanStage defines it: the relationship
 * officer, credit manager, credit analyst, head of credit (offer), final approval (approval), then finance.
 */
export const LOAN_STAGES = ["APPLICATION", "VERIFICATION", "ASSESSMENT", "OFFER", "APPROVAL", "DISBURSEMENT"] as const
export const loanStageSchema = z.enum(LOAN_STAGES)

export const LOAN_STAGE_LABELS: Record<(typeof LOAN_STAGES)[number], string> = {
  APPLICATION: "Application",
  VERIFICATION: "Verification",
  ASSESSMENT: "Assessment",
  OFFER: "Offer",
  APPROVAL: "Approval",
  DISBURSEMENT: "Disbursement",
}

/** One move between stages (LoanStageActionOut). */
export const loanStageActionSchema = z.object({
  id: z.string(),
  action: z.enum(["ADVANCE", "RETURN"]),
  from_stage: loanStageSchema,
  to_stage: loanStageSchema,
  /** The note for the next stage, or what to fix on a return. May be empty on an advance. */
  reason: z.string(),
  performed_by: userSummarySchema.nullable(),
  /** ISO date-time. */
  created_at: z.string(),
})

/** A loan product nested in a loan (LoanProductSummary). */
export const loanProductSummarySchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
})

/**
 * Whether each identity check passed for one person on the application (the applicant, the next of kin or a
 * guarantor). False until a credit manager's check passes, and cleared again if the number or the name changes.
 * Read leniently (missing is false), as the API has moved these between records before.
 */
const identityCheckFields = {
  bvn_verified: z.boolean().default(false),
  nin_verified: z.boolean().default(false),
  cac_verified: z.boolean().default(false),
  drivers_license_verified: z.boolean().default(false),
}

/** Fields every person on the application has. Newer ones are read leniently: missing is empty. */
const personFields = {
  id: z.string(),
  first_name: z.string(),
  /** Empty when none. */
  middle_name: z.string().default(""),
  last_name: z.string(),
  email: z.string(),
  phone: z.string(),
  /** ISO date. */
  date_of_birth: z.string(),
  address: z.string(),
  bvn: z.string(),
  nin: z.string().default(""),
  /** Any government ID; empty when none. */
  id_number: z.string().default(""),
  /** Empty when none. */
  rc_number: z.string().default(""),
  /** Empty when none. */
  drivers_license_number: z.string().default(""),
  ...identityCheckFields,
}

/** One loan application in a list, without its records (LoanListOut). */
export const loanListItemSchema = z.object({
  id: z.string(),
  /** e.g. LA-20261113-0001. Never changes. */
  reference: z.string(),
  stage: loanStageSchema,
  stage_label: z.string(),
  status: loanStatusSchema,
  status_label: z.string(),
  loan_product: loanProductSummarySchema,
  branch: branchSummarySchema,
  relationship_officer: userSummarySchema,
  /** First and last name. */
  applicant_name: z.string(),
  /** Naira, as a decimal string, e.g. "1500000.00". */
  amount: z.string(),
  tenor_months: z.number().int(),
  /** Percent a month, flat, as a decimal string: the product's rate when the application was made. */
  interest_rate: z.string(),
  ...auditFields,
})

/** GET /loans/ query parameters. */
export const loanListParamsSchema = z.object({
  page: z.number().int().positive().optional(),
  page_size: z.number().int().positive().max(100).optional(),
  /** Part of the reference or the applicant's name. */
  search: z.string().optional(),
  stage: z.array(loanStageSchema).optional(),
  status: z.array(loanStatusSchema).optional(),
  /** Loan product ids. */
  loan_product: z.array(z.string()).optional(),
})

/** GET /loans/: one page of applications, newest first. */
export const loanPageSchema = z.object({ ...pageFields, results: z.array(loanListItemSchema) })

/** GET /loans/ */
export const loanPageResponseSchema = z.object({ ...responseFields, data: loanPageSchema })

export const RECORD_OWNERS = ["BORROWER", "GUARANTOR"] as const
export const recordOwnerSchema = z.enum(RECORD_OWNERS)

export const COLLATERAL_TYPES = [
  "LAND",
  "BUILDING",
  "VEHICLE",
  "EQUIPMENT",
  "INVENTORY",
  "SHARES",
  "CASH_DEPOSIT",
  "OTHER",
] as const
export const collateralTypeSchema = z.enum(COLLATERAL_TYPES)

export const COLLATERAL_TYPE_LABELS: Record<(typeof COLLATERAL_TYPES)[number], string> = {
  LAND: "Land",
  BUILDING: "Building",
  VEHICLE: "Vehicle",
  EQUIPMENT: "Equipment",
  INVENTORY: "Inventory",
  SHARES: "Shares",
  CASH_DEPOSIT: "Cash deposit",
  OTHER: "Other",
}

/** The loan itself (LoanInRequest). Amounts are naira as decimal strings, e.g. "1500000". */
export const loanInputSchema = z.object({
  loan_product_id: z.string(),
  /** Leave out for the relationship officer's branch. */
  branch_id: z.string().nullable().optional(),
  purpose: z.string(),
  amount: z.string(),
  tenor_months: z.number().int(),
})

/** The applicant (LoanApplicantInRequest). BVN, NIN and ID number are sent in full. */
export const loanApplicantInputSchema = z.object({
  first_name: z.string(),
  middle_name: z.string().optional(),
  last_name: z.string(),
  email: z.string(),
  phone: z.string(),
  /** ISO date. */
  date_of_birth: z.string(),
  address: z.string(),
  /** Optional: any government ID. */
  id_number: z.string().optional(),
  /** Optional. */
  drivers_license_number: z.string().optional(),
  account_name: z.string(),
  account_number: z.string(),
  bvn: z.string(),
  nin: z.string(),
  sector_id: z.string(),
  type_of_work_id: z.string(),
  rc_number: z.string().optional(),
  tin_number: z.string().optional(),
  years_in_operation: z.number().int(),
  state: z.string(),
  registered_address: z.string().optional(),
  business_address: z.string(),
})

/** On an update, the id of the record to change; left out to add a new one. */
const recordId = { id: z.string().optional() }

/** A guarantor or the next of kin (GuarantorInRequest, NextOfKinInRequest). */
export const relatedPersonInputSchema = z.object({
  ...recordId,
  first_name: z.string(),
  middle_name: z.string().optional(),
  last_name: z.string(),
  email: z.string(),
  phone: z.string(),
  /** ISO date. */
  date_of_birth: z.string(),
  address: z.string(),
  /** Optional: any government ID. */
  id_number: z.string().optional(),
  nin: z.string(),
  occupation: z.string(),
  /** Naira, as a decimal string. */
  monthly_income: z.string(),
  relationship_to_applicant: z.string(),
  bvn: z.string(),
})

/** Something pledged against the loan (CollateralInRequest). */
export const collateralInputSchema = z.object({
  ...recordId,
  owner: recordOwnerSchema,
  /** When owner is GUARANTOR: the guarantor's position in `guarantors`, from 0. */
  guarantor: z.number().int().nullable().optional(),
  collateral_type: collateralTypeSchema,
  name: z.string(),
  description: z.string().optional(),
  /** Naira, as a decimal string. */
  estimated_value: z.string(),
  /** Naira, as a decimal string; at most the estimated value. */
  minimum_estimated_value: z.string().nullable().optional(),
  documents: z.array(storedFileSchema).optional(),
})

/** A supporting document (DocumentInRequest). */
export const loanDocumentInputSchema = z.object({
  ...recordId,
  owner: recordOwnerSchema,
  /** When owner is GUARANTOR: the guarantor's position in `guarantors`, from 0. */
  guarantor: z.number().int().nullable().optional(),
  description: z.string(),
  file: storedFileSchema,
})

/**
 * POST /loans/ and PUT /loans/{id}/: the whole application in one request (LoanApplicationInRequest). On an update,
 * records with an `id` are changed, records without one are added, and records left out are removed.
 */
export const loanApplicationInputSchema = z.object({
  loan: loanInputSchema,
  loan_applicant: loanApplicantInputSchema,
  next_of_kin: relatedPersonInputSchema,
  /** 2–4. */
  guarantors: z.array(relatedPersonInputSchema),
  collaterals: z.array(collateralInputSchema),
  documents: z.array(loanDocumentInputSchema).optional(),
  statements: z.array(z.object({ ...recordId, file: storedFileSchema })).optional(),
})

/**
 * A booked application (LoanOut), without its records: the list and the confirmation only need these.
 * The applicant, parties, collateral and files are left out until a page shows them.
 */
export const loanSchema = loanListItemSchema.omit({ applicant_name: true }).extend({
  purpose: z.string(),
  /** ISO date-time; null unless cancelled. */
  cancelled_at: z.string().nullable(),
  cancellation_reason: z.string(),
})

/** POST /loans/ */
export const loanResponseSchema = z.object({ ...responseFields, data: loanSchema })

/** The applicant as booked (LoanApplicantOut), identity numbers in full, with their identity check results. */
export const loanApplicantSchema = z.object({
  ...personFields,
  account_name: z.string(),
  account_number: z.string(),
  sector: recordSummarySchema,
  type_of_work: recordSummarySchema,
  /** Empty when none. */
  tin_number: z.string(),
  years_in_operation: z.number().int(),
  state: z.string(),
  registered_address: z.string(),
  business_address: z.string(),
})

/** The next of kin as booked (NextOfKinOut), with their identity check results. */
export const nextOfKinSchema = z.object({
  ...personFields,
  occupation: z.string(),
  /** Naira, as a decimal string. */
  monthly_income: z.string(),
  relationship_to_applicant: z.string(),
})

/** A guarantor as booked (GuarantorOut). */
export const guarantorSchema = nextOfKinSchema.extend({
  /** Their place in the application's guarantors, from 0; collateral and documents point at it. */
  position: z.number().int(),
})

/** Who owns a collateral or document, as booked. */
const ownedFields = {
  owner: recordOwnerSchema,
  owner_label: z.string(),
  /** When owner is GUARANTOR: the guarantor's position, from 0. */
  guarantor: z.number().int().nullable(),
  guarantor_id: z.string().nullable(),
  /** The guarantor's first and last name, if any. Optional while older API builds leave it out. */
  guarantor_name: z.string().nullable().optional(),
}

/** A collateral as booked (CollateralOut). */
export const collateralSchema = z.object({
  id: z.string(),
  ...ownedFields,
  collateral_type: collateralTypeSchema,
  collateral_type_label: z.string(),
  name: z.string(),
  description: z.string(),
  /** Naira, as a decimal string. */
  estimated_value: z.string(),
  /** Naira, as a decimal string; null when not given. */
  minimum_estimated_value: z.string().nullable(),
  documents: z.array(fileOutSchema),
})

/** A supporting document as booked (DocumentOut). */
export const loanDocumentSchema = z.object({
  id: z.string(),
  ...ownedFields,
  description: z.string(),
  file: fileOutSchema,
})

export const STATEMENT_STATUSES = ["PENDING", "PROCESSING", "COMPLETED", "FAILED"] as const

/** A statement of account and what reading it found (StatementOut). Figures are null until it's read. */
export const statementSchema = z.object({
  id: z.string(),
  file: fileOutSchema,
  status: z.enum(STATEMENT_STATUSES),
  status_label: z.string(),
  /** ISO date-time. */
  processed_at: z.string().nullable(),
  /** Empty unless reading it failed. */
  failure_reason: z.string(),
  /** ISO date. */
  period_start: z.string().nullable(),
  /** ISO date. */
  period_end: z.string().nullable(),
  /** Naira, as decimal strings. */
  opening_balance: z.string().nullable(),
  closing_balance: z.string().nullable(),
  total_credits: z.string().nullable(),
  total_debits: z.string().nullable(),
  average_monthly_credits: z.string().nullable(),
  average_monthly_balance: z.string().nullable(),
})

/** One application with every record that belongs to it (LoanOut). */
export const loanDetailSchema = loanSchema.extend({
  cancelled_by: userSummarySchema.nullable(),
  loan_applicant: loanApplicantSchema,
  next_of_kin: nextOfKinSchema,
  guarantors: z.array(guarantorSchema),
  collaterals: z.array(collateralSchema),
  documents: z.array(loanDocumentSchema),
  statements: z.array(statementSchema),
  /** How it moved between stages, oldest first. */
  stage_actions: z.array(loanStageActionSchema),
})

/** GET and PUT /loans/{id}/, and its advance, return and cancel actions. */
export const loanDetailResponseSchema = z.object({ ...responseFields, data: loanDetailSchema })

export const LOAN_IDENTITY_CHECKS = ["BVN", "NIN", "CAC", "DRIVERS_LICENSE"] as const
export const loanIdentityCheckTypeSchema = z.enum(LOAN_IDENTITY_CHECKS)

/** The result of one identity check on an application (LoanIdentityCheckOut). */
export const loanIdentityCheckSchema = z.object({
  identity_type: loanIdentityCheckTypeSchema,
  /** Whether the person's name matches the verified identity's. */
  passed: z.boolean(),
  /** e.g. "BVN check passed: the applicant's name matches the verified BVN." */
  message: z.string(),
  identity: identitySchema,
  /** The person checked, with all their check results after this check (LoanPersonChecksOut). */
  person: z.object({
    id: z.string(),
    /** applicant, next of kin or guarantor. */
    role: z.string(),
    name: z.string(),
    ...identityCheckFields,
  }),
})

/** POST /loans/{id}/verify/{bvn,nin,cac,drivers-license}/ */
export const loanIdentityCheckResponseSchema = z.object({ ...responseFields, data: loanIdentityCheckSchema })

/** POST /loans/{id}/advance/ (LoanAdvanceInRequest). */
export const loanAdvanceInputSchema = z.object({
  /** Optional note for the next stage. */
  reason: z.string().trim().max(1000, "Keep it under 1,000 characters"),
})

/** POST /loans/{id}/return/ (LoanReturnInRequest). */
export const loanReturnInputSchema = z.object({
  /** Required: what to fix. */
  reason: z.string().trim().min(1, "Say what needs fixing").max(1000, "Keep it under 1,000 characters"),
})

/** POST /loans/{id}/cancel/ (LoanCancelInRequest). */
export const loanCancelInputSchema = z.object({
  /** Optional: why it's cancelled. */
  reason: z.string().trim().max(1000, "Keep it under 1,000 characters"),
})
