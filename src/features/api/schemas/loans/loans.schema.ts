import { z } from "zod"
import { pageFields, responseFields } from "../common/response.schema"
import {
  auditFields,
  branchSummarySchema,
  recordSummarySchema,
  regionSummarySchema,
  userSummarySchema,
} from "../common/summary.schema"
import { identitySchema } from "../identities/identities.schema"
import { fileOutSchema } from "../uploads/uploads.schema"

/**
 * ACTIVE while it moves through the stages; PENDING_APPROVAL once finally approved and waiting on the applicant's
 * answer to the loan offer; DISBURSED once paid out. CANCELLED and DISBURSED never change again.
 */
export const LOAN_STATUSES = ["ACTIVE", "PENDING_APPROVAL", "CANCELLED", "DISBURSED"] as const
export const loanStatusSchema = z.enum(LOAN_STATUSES)

export const LOAN_STATUS_LABELS: Record<(typeof LOAN_STATUSES)[number], string> = {
  ACTIVE: "Active",
  PENDING_APPROVAL: "Pending approval",
  CANCELLED: "Cancelled",
  DISBURSED: "Disbursed",
}

/**
 * Where an application is in the approval flow, as the backend's LoanStage defines it. Each stage is named after the
 * role that works it. The route depends on the product's category (see `LOAN_ROUTES`):
 * retail goes relationship officer → branch manager → branch supervisor (HEAD_RETAIL) → credit analyst → MCC,
 * SME goes relationship officer → team lead → head SME → credit analyst → MCC. Both then end the same way: MCC (levels
 * 1 to 3) → BCC (only if MCC level 3 sends it on) → PENDING_APPROVAL (finally approved, waiting on the applicant) →
 * DISBURSEMENT (the applicant accepted).
 */
export const LOAN_STAGES = [
  "RELATIONSHIP_OFFICER",
  "BRANCH_MANAGER",
  "TEAM_LEAD",
  "BRANCH_SUPERVISOR",
  "HEAD_RETAIL",
  "HEAD_SME",
  "CREDIT_ANALYST",
  "MCC",
  "BCC",
  "PENDING_APPROVAL",
  "DISBURSEMENT",
] as const
export const loanStageSchema = z.enum(LOAN_STAGES)

export const LOAN_STAGE_LABELS: Record<(typeof LOAN_STAGES)[number], string> = {
  RELATIONSHIP_OFFICER: "Relationship officer",
  BRANCH_MANAGER: "Branch manager",
  TEAM_LEAD: "Team lead",
  BRANCH_SUPERVISOR: "Branch supervisor",
  HEAD_RETAIL: "Branch supervisor",
  HEAD_SME: "Head SME",
  CREDIT_ANALYST: "Credit analyst",
  MCC: "MCC",
  BCC: "BCC",
  PENDING_APPROVAL: "Pending approval",
  DISBURSEMENT: "Disbursement",
}

/** The MCC level an application is with at the MCC stage; only members of that level act on it. */
export const mccStageSchema = z.union([z.literal(1), z.literal(2), z.literal(3)])

/**
 * The applicant's answer to the loan offer the final approval emails them: PENDING until it's sent, SENT until they
 * answer, then APPROVED (on to disbursement) or DECLINED.
 */
export const APPLICANT_RESPONSES = ["PENDING", "SENT", "APPROVED", "DECLINED"] as const
export const applicantResponseSchema = z.enum(APPLICANT_RESPONSES)

/** Each kind of move recorded in `stage_actions`. */
export const LOAN_STAGE_ACTIONS = [
  "ADVANCE",
  "RETURN",
  "MCC_RECOMMENDATION",
  "FINAL_APPROVAL",
  "APPLICANT_ACCEPT",
  "APPLICANT_DECLINE",
  "DISBURSE",
] as const

/**
 * The old branch supervisor step, which the app no longer shows: head retail (HEAD_RETAIL) is now called the branch
 * supervisor and takes its place. The backend still has the stage until it drops it.
 */
export const RETIRED_STAGE = "BRANCH_SUPERVISOR"

/** The stages the app shows, e.g. in stage filters. */
export const SHOWN_LOAN_STAGES = LOAN_STAGES.filter((stage) => stage !== RETIRED_STAGE)

/** One move between stages (LoanStageActionOut). */
export const loanStageActionSchema = z.object({
  id: z.string(),
  action: z.enum(LOAN_STAGE_ACTIONS),
  from_stage: loanStageSchema,
  to_stage: loanStageSchema,
  /** The MCC levels either side of an MCC recommendation; null away from MCC. */
  from_mcc_stage: mccStageSchema.nullable().default(null),
  to_mcc_stage: mccStageSchema.nullable().default(null),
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
 * Whether each identity check passed for one person on the application (the applicant or a guarantor). False until the identity check stage's check passes, and cleared again if the number or the name changes.
 * Read leniently (missing is false), as the API has moved these between records before.
 */
const identityCheckFields = {
  bvn_verified: z.boolean().default(false),
  nin_verified: z.boolean().default(false),
  cac_verified: z.boolean().default(false),
  drivers_license_verified: z.boolean().default(false),
}

/** A text field a guarantor may leave out: read as empty whether the API sends "", null or nothing. */
const optionalText = () =>
  z
    .string()
    .nullish()
    .transform((value) => value ?? "")

/**
 * Fields every person on the application has. Only the names are always there: a guarantor's contact details and
 * identity numbers are optional, so they're read as empty when missing.
 */
const personFields = {
  id: z.string(),
  first_name: z.string(),
  /** Empty when none. */
  middle_name: z.string().default(""),
  last_name: z.string(),
  email: optionalText(),
  phone: optionalText(),
  /** ISO date; empty when not given. */
  date_of_birth: optionalText(),
  address: optionalText(),
  bvn: optionalText(),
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
  /** The relationship officer's branch, where it was booked. */
  branch: branchSummarySchema,
  /** The branch's region. Read leniently, as applications booked before regions came in may have none. */
  region: regionSummarySchema.nullable().default(null),
  /** The relationship officer who holds it: who booked it, or who it was reassigned to. */
  relationship_officer: userSummarySchema,
  /** The credit analyst who holds it: the first to work on it at their stage, or who it was reassigned to. */
  credit_analyst: userSummarySchema.nullable().default(null),
  /** First and last name. */
  applicant_name: z.string(),
  /** Naira, as a decimal string, e.g. "1500000.00". */
  amount: z.string(),
  tenor_months: z.number().int(),
  /** Percent a month, flat, as a decimal string: the product's rate when the application was made. */
  interest_rate: z.string(),
  /** The applicant's answer to the loan offer. Read leniently while older API builds leave it out. */
  applicant_response: applicantResponseSchema.default("PENDING"),
  applicant_response_label: z.string().default(""),
  ...auditFields,
})

/** GET /loans/: one page of applications, newest first. */
export const loanPageSchema = z.object({ ...pageFields, results: z.array(loanListItemSchema) })

/** GET /loans/ */
export const loanPageResponseSchema = z.object({ ...responseFields, data: loanPageSchema })

export const RECORD_OWNERS = ["BORROWER", "GUARANTOR"] as const
export const recordOwnerSchema = z.enum(RECORD_OWNERS)

export const COLLATERAL_TYPES = [
  "REAL_ESTATE_LAND",
  "REAL_ESTATE_BUILDING",
  "REAL_ESTATE_SHOP",
  "VEHICLE_CAR",
  "VEHICLE_TRUCK",
  "ASSETS",
  "INVENTORY",
  "JEWELRY",
  "CASH_DEPOSIT",
  "BANK_CHEQUE",
] as const

/** True for a type the form offers; the API may still send older ones (LAND, VEHICLE) on applications. */
export function isCollateralType(value: string): value is (typeof COLLATERAL_TYPES)[number] {
  return (COLLATERAL_TYPES as readonly string[]).includes(value)
}

export const COLLATERAL_TYPE_LABELS: Record<(typeof COLLATERAL_TYPES)[number], string> = {
  REAL_ESTATE_LAND: "Real Estates (Land)",
  REAL_ESTATE_BUILDING: "Real Estates (Building)",
  REAL_ESTATE_SHOP: "Real Estates (Shop)",
  VEHICLE_CAR: "Vehicle (Car)",
  VEHICLE_TRUCK: "Vehicle (Truck)",
  ASSETS: "Assets",
  INVENTORY: "Inventory",
  JEWELRY: "Jewelry",
  CASH_DEPOSIT: "Cash deposit",
  BANK_CHEQUE: "Bank cheque",
}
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

/** A guarantor as booked (GuarantorOut), with their identity check results. */
export const guarantorSchema = z.object({
  ...personFields,
  occupation: optionalText(),
  /** Naira, as a decimal string; empty when not given. */
  monthly_income: optionalText(),
  relationship_to_applicant: optionalText(),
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
  /**
   * Read as text, not the form's list: the API still sends its own types (LAND, VEHICLE, …), and one the app doesn't
   * know must never stop an application from opening. `collateral_type_label` is what's shown.
   */
  collateral_type: z.string(),
  collateral_type_label: z.string(),
  name: z.string(),
  description: z.string(),
  /** Naira, as a decimal string. */
  estimated_value: z.string(),
  /** Naira, as a decimal string; null when not given. */
  minimum_estimated_value: z.string().nullable(),
  /** Real estate only: where the property is; empty when not given. */
  address: optionalText(),
  /** Real estate only: the map position in decimal degrees; null when not given. */
  latitude: z.union([z.string(), z.number()]).nullish().transform(toCoordinate),
  longitude: z.union([z.string(), z.number()]).nullish().transform(toCoordinate),
  documents: z.array(fileOutSchema),
})

/** A coordinate as a number, or null when missing or not a number. */
function toCoordinate(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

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
  /** Naira: the credits that count towards the turnover (those the credit analyst didn't leave out). */
  total_turnover: z.string().nullable(),
  /** Naira: `total_turnover` over the calendar months of its period. */
  average_monthly_turnover: z.string().nullable(),
})

/** One application with every record that belongs to it (LoanOut). */
export const loanDetailSchema = loanSchema.extend({
  cancelled_by: userSummarySchema.nullable(),
  /** At the MCC stage, the level it's with; null at every other stage. */
  mcc_stage: mccStageSchema.nullable().default(null),
  /** True once MCC (level 2 or 3) or BCC gave the final approval. */
  final_approval: z.boolean().default(false),
  /** Where the final approval was given (MCC or BCC): only that role returns or cancels it at PENDING_APPROVAL. */
  final_approval_stage: loanStageSchema.nullable().catch(null),
  /** ISO date-time; null until finally approved. */
  final_approved_at: z.string().nullable().default(null),
  final_approved_by: userSummarySchema.nullable().default(null),
  /** ISO date-time the loan offer was emailed; null until then. */
  offer_sent_at: z.string().nullable().default(null),
  /** ISO date-time the applicant answered the offer; null until then. */
  applicant_responded_at: z.string().nullable().default(null),
  /** ISO date-time; null until disbursed. */
  disbursed_at: z.string().nullable().default(null),
  disbursed_by: userSummarySchema.nullable().default(null),
  loan_applicant: loanApplicantSchema,
  guarantors: z.array(guarantorSchema),
  collaterals: z.array(collateralSchema),
  documents: z.array(loanDocumentSchema),
  statements: z.array(statementSchema),
  /** How it moved between stages, oldest first. */
  stage_actions: z.array(loanStageActionSchema),
})

/** GET and PUT /loans/{id}/, and its advance, return and cancel actions. */
export const loanDetailResponseSchema = z.object({ ...responseFields, data: loanDetailSchema })

/** POST /loans/{id}/final-approval/: the application, with the loan offer's PIN outside production (null in it). */
export const loanFinalApprovalResponseSchema = z.object({
  ...responseFields,
  data: loanDetailSchema.extend({ offer_pin: z.string().nullable().default(null) }),
})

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
    /** applicant or guarantor. */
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
  /** Any stage before the current one in the application's flow; that stage's role gets it back. */
  stage: loanStageSchema,
  /** Required: what to fix. */
  reason: z.string().trim().min(1, "Say what needs fixing").max(1000, "Keep it under 1,000 characters"),
})

/** POST /loans/{id}/mcc-recommendation/, final-approval/ and disburse/ (LoanDecisionInRequest), with the PIN. */
export const loanDecisionInputSchema = z.object({
  /** Optional, kept in `stage_actions`. */
  reason: z.string().trim().max(1000, "Keep it under 1,000 characters"),
})

/** POST /loans/{id}/cancel/ (LoanCancelInRequest). */
export const loanCancelInputSchema = z.object({
  /** Optional: why it's cancelled. */
  reason: z.string().trim().max(1000, "Keep it under 1,000 characters"),
})
