import type { z } from "zod"
import type {
  collateralSchema,
  guarantorSchema,
  loanApplicantSchema,
  loanAdvanceInputSchema,
  loanCancelInputSchema,
  loanIdentityCheckSchema,
  loanIdentityCheckTypeSchema,
  loanReturnInputSchema,
  loanStageActionSchema,
  loanStageSchema,
  loanDetailResponseSchema,
  loanDetailSchema,
  loanDocumentSchema,
  loanResponseSchema,
  loanSchema,
  recordOwnerSchema,
  loanListItemSchema,
  loanPageResponseSchema,
  loanPageSchema,
  loanProductSummarySchema,
  loanStatusSchema,
  statementSchema,
  applicantResponseSchema,
  loanDecisionInputSchema,
  loanFinalApprovalResponseSchema,
  mccStageSchema,
} from "../../schemas/loans/loans.schema"
import type { COLLATERAL_TYPES } from "../../schemas/loans/loans.schema"
import type { StoredFile } from "../uploads/uploads.types"

export type LoanStatus = z.infer<typeof loanStatusSchema>

export type LoanStage = z.infer<typeof loanStageSchema>

export type LoanStageAction = z.infer<typeof loanStageActionSchema>

export type LoanProductSummary = z.infer<typeof loanProductSummarySchema>

export type LoanListItem = z.infer<typeof loanListItemSchema>

/** GET /loans/ query parameters. */
export interface LoanListParams {
  page?: number
  /** At most 100. */
  page_size?: number
  /** Part of the reference or the applicant's name. */
  search?: string
  stage?: LoanStage[]
  status?: LoanStatus[]
  /** Loan product ids. */
  loan_product?: string[]
}

export type LoanPage = z.infer<typeof loanPageSchema>

export type LoanPageResponse = z.infer<typeof loanPageResponseSchema>

export type RecordOwner = z.infer<typeof recordOwnerSchema>

export type CollateralType = (typeof COLLATERAL_TYPES)[number]

/** On an update, the id of the record to change; left out to add a new one. */
interface RecordId {
  id?: string
}

/** The loan itself (LoanInRequest). Amounts are naira as decimal strings, e.g. "1500000". */
export interface LoanInput {
  loan_product_id: string
  purpose: string
  amount: string
  tenor_months: number
}

/** The applicant (LoanApplicantInRequest). BVN, NIN and ID number are sent in full. */
export interface LoanApplicantInput {
  first_name: string
  middle_name?: string
  last_name: string
  email: string
  phone: string
  /** ISO date. */
  date_of_birth: string
  address: string
  /** Optional: any government ID. */
  id_number?: string
  drivers_license_number?: string
  account_name: string
  account_number: string
  bvn: string
  nin: string
  sector_id: string
  type_of_work_id: string
  rc_number?: string
  tin_number?: string
  years_in_operation: number
  state: string
  registered_address?: string
  business_address: string
}

/** A guarantor (GuarantorInRequest). Everything is required but the middle name and ID number. */
export interface GuarantorInput extends RecordId {
  first_name: string
  middle_name?: string
  last_name: string
  email: string
  phone: string
  /** ISO date. */
  date_of_birth: string
  address: string
  /** Optional: any government ID. */
  id_number?: string
  bvn: string
  nin: string
  occupation: string
  /** Naira, as a decimal string. */
  monthly_income: string
  relationship_to_applicant: string
}

/** Something pledged against the loan (CollateralInRequest). */
export interface CollateralInput extends RecordId {
  owner: RecordOwner
  /** When owner is GUARANTOR: the guarantor's position in `guarantors`, from 0. */
  guarantor?: number | null
  collateral_type: CollateralType
  name: string
  description?: string
  /** Naira, as a decimal string. */
  estimated_value: string
  /** Naira, as a decimal string; at most the estimated value. */
  minimum_estimated_value?: string | null
  /** Real estate only: where the property is. */
  address?: string
  /** Real estate only: the property's map position in decimal degrees, e.g. "6.524379". */
  latitude?: string | null
  longitude?: string | null
  documents?: StoredFile[]
}

/** A supporting document (DocumentInRequest). */
export interface LoanDocumentInput extends RecordId {
  owner: RecordOwner
  /** When owner is GUARANTOR: the guarantor's position in `guarantors`, from 0. */
  guarantor?: number | null
  description: string
  file: StoredFile
}

/**
 * POST /loans/ and PUT /loans/{id}/: the whole application in one request (LoanApplicationDocsInRequest). On an
 * update, records with an `id` are changed, records without one are added, and records left out are removed.
 */
export interface LoanApplicationInput {
  loan: LoanInput
  loan_applicant: LoanApplicantInput
  /** Optional, up to 4. */
  guarantors: GuarantorInput[]
  collaterals: CollateralInput[]
  documents?: LoanDocumentInput[]
  /** At most 5. */
  statements?: (RecordId & { file: StoredFile })[]
}

export type Loan = z.infer<typeof loanSchema>

export type LoanResponse = z.infer<typeof loanResponseSchema>

export type LoanApplicant = z.infer<typeof loanApplicantSchema>

export type Guarantor = z.infer<typeof guarantorSchema>

export type Collateral = z.infer<typeof collateralSchema>

export type LoanDocument = z.infer<typeof loanDocumentSchema>

export type Statement = z.infer<typeof statementSchema>

export type LoanDetail = z.infer<typeof loanDetailSchema>

export type LoanCancelInput = z.infer<typeof loanCancelInputSchema>

export type LoanAdvanceInput = z.infer<typeof loanAdvanceInputSchema>

export type LoanReturnInput = z.infer<typeof loanReturnInputSchema>

/**
 * POST /loans/{id}/reassign/ (LoanReassignInRequest): gives an application at the relationship officer or credit
 * analyst stage to another active user with that role.
 */
export interface LoanReassignInput {
  user_id: string
  /** Optional: why. At most 1,000 characters. */
  reason?: string
}

export type LoanIdentityCheckType = z.infer<typeof loanIdentityCheckTypeSchema>

export type LoanIdentityCheck = z.infer<typeof loanIdentityCheckSchema>

export type LoanDetailResponse = z.infer<typeof loanDetailResponseSchema>

/** What POST /loans/{id}/cancel/ takes: which application, and why. */
export interface CancelLoanInput {
  id: string
  input: LoanCancelInput
}

/** What POST /loans/{id}/advance/ takes: which application, and an optional note. */
export type LoanDecisionInput = z.infer<typeof loanDecisionInputSchema>

/** What POST /loans/{id}/mcc-recommendation/, final-approval/ and disburse/ take: the note, plus the caller's PIN. */
export interface LoanDecisionRequest {
  id: string
  input: LoanDecisionInput & { pin: string }
}

export type LoanFinalApprovalResponse = z.infer<typeof loanFinalApprovalResponseSchema>

/** The finally approved application, with `offer_pin` outside production. */
export type LoanFinalApproval = LoanFinalApprovalResponse["data"]

export type ApplicantResponse = z.infer<typeof applicantResponseSchema>

export type MccStage = z.infer<typeof mccStageSchema>

export interface AdvanceLoanInput {
  id: string
  /** The form's note, plus the caller's 4-digit security PIN from the PIN modal. */
  input: LoanAdvanceInput & { pin: string }
}

/** What POST /loans/{id}/return/ takes: which application, and what to fix. */
/** What POST /loans/{id}/reassign/ takes: which application, who takes it over, and why. */
export interface ReassignLoanInput {
  id: string
  input: LoanReassignInput
}

export interface ReturnLoanInput {
  id: string
  /** The form's stage and reason, plus the caller's 4-digit security PIN from the PIN modal. */
  input: LoanReturnInput & { pin: string }
}

/** What PUT /loans/{id}/ takes: which application, and the whole of it. */
export interface UpdateLoanInput {
  id: string
  input: LoanApplicationInput
}
