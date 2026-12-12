import type { z } from "zod"
import type {
  dashboardOverviewResponseSchema,
  dashboardOverviewSchema,
  loanInvolvementSchema,
  loanTotalsSchema,
  myLoanSchema,
  myLoansPageSchema,
  myLoansResponseSchema,
  myWorkResponseSchema,
  myWorkSchema,
} from "../../schemas/dashboard/dashboard.schema"
import type { LoanListParams } from "../loans/loans.types"

export type LoanTotals = z.infer<typeof loanTotalsSchema>

export type DashboardOverview = z.infer<typeof dashboardOverviewSchema>

export type DashboardOverviewResponse = z.infer<typeof dashboardOverviewResponseSchema>

export type MyWork = z.infer<typeof myWorkSchema>

export type MyWorkResponse = z.infer<typeof myWorkResponseSchema>

export type LoanInvolvement = z.infer<typeof loanInvolvementSchema>

export type MyLoan = z.infer<typeof myLoanSchema>

/** GET /dashboard/my-loans/ query parameters: the loan list's, plus involvement. */
export interface MyLoansParams extends LoanListParams {
  involvement?: LoanInvolvement[]
}

export type MyLoansPage = z.infer<typeof myLoansPageSchema>

export type MyLoansResponse = z.infer<typeof myLoansResponseSchema>
