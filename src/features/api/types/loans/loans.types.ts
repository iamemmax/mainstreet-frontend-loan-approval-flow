import type { z } from "zod"
import type {
  collateralInputSchema,
  collateralSchema,
  collateralTypeSchema,
  guarantorSchema,
  loanApplicantInputSchema,
  loanApplicantSchema,
  loanApplicationInputSchema,
  loanAdvanceInputSchema,
  loanCancelInputSchema,
  loanIdentityCheckSchema,
  loanIdentityCheckTypeSchema,
  loanReturnInputSchema,
  loanStageActionSchema,
  loanStageSchema,
  loanDetailResponseSchema,
  loanDetailSchema,
  loanDocumentInputSchema,
  loanDocumentSchema,
  loanResponseSchema,
  loanSchema,
  nextOfKinSchema,
  recordOwnerSchema,
  relatedPersonInputSchema,
  loanListItemSchema,
  loanListParamsSchema,
  loanPageResponseSchema,
  loanPageSchema,
  loanProductSummarySchema,
  loanStatusSchema,
  statementSchema,
} from "../../schemas/loans/loans.schema"

export type LoanStatus = z.infer<typeof loanStatusSchema>
export type LoanStage = z.infer<typeof loanStageSchema>
export type LoanStageAction = z.infer<typeof loanStageActionSchema>
export type LoanProductSummary = z.infer<typeof loanProductSummarySchema>
export type LoanListItem = z.infer<typeof loanListItemSchema>
export type LoanListParams = z.infer<typeof loanListParamsSchema>
export type LoanPage = z.infer<typeof loanPageSchema>

export type LoanPageResponse = z.infer<typeof loanPageResponseSchema>

export type RecordOwner = z.infer<typeof recordOwnerSchema>
export type CollateralType = z.infer<typeof collateralTypeSchema>
export type LoanApplicantInput = z.infer<typeof loanApplicantInputSchema>
export type RelatedPersonInput = z.infer<typeof relatedPersonInputSchema>
export type CollateralInput = z.infer<typeof collateralInputSchema>
export type LoanDocumentInput = z.infer<typeof loanDocumentInputSchema>
export type LoanApplicationInput = z.infer<typeof loanApplicationInputSchema>
export type Loan = z.infer<typeof loanSchema>

export type LoanResponse = z.infer<typeof loanResponseSchema>

export type LoanApplicant = z.infer<typeof loanApplicantSchema>
export type NextOfKin = z.infer<typeof nextOfKinSchema>
export type Guarantor = z.infer<typeof guarantorSchema>
export type Collateral = z.infer<typeof collateralSchema>
export type LoanDocument = z.infer<typeof loanDocumentSchema>
export type Statement = z.infer<typeof statementSchema>
export type LoanDetail = z.infer<typeof loanDetailSchema>
export type LoanCancelInput = z.infer<typeof loanCancelInputSchema>
export type LoanAdvanceInput = z.infer<typeof loanAdvanceInputSchema>
export type LoanReturnInput = z.infer<typeof loanReturnInputSchema>
export type LoanIdentityCheckType = z.infer<typeof loanIdentityCheckTypeSchema>
export type LoanIdentityCheck = z.infer<typeof loanIdentityCheckSchema>

export type LoanDetailResponse = z.infer<typeof loanDetailResponseSchema>

/** What POST /loans/{id}/cancel/ takes: which application, and why. */
export interface CancelLoanInput {
  id: string
  input: LoanCancelInput
}

/** What POST /loans/{id}/advance/ takes: which application, and an optional note. */
export interface AdvanceLoanInput {
  id: string
  input: LoanAdvanceInput
}

/** What POST /loans/{id}/return/ takes: which application, and what to fix. */
export interface ReturnLoanInput {
  id: string
  input: LoanReturnInput
}

/** What PUT /loans/{id}/ takes: which application, and the whole of it. */
export interface UpdateLoanInput {
  id: string
  input: LoanApplicationInput
}
