import type { z } from "zod"
import type {
  dashboardOverviewResponseSchema,
  dashboardOverviewSchema,
  loanInvolvementSchema,
  loanTotalsSchema,
  myLoanSchema,
  myLoansPageSchema,
  myLoansParamsSchema,
  myLoansResponseSchema,
  myWorkResponseSchema,
  myWorkSchema,
} from "../../schemas/dashboard/dashboard.schema"

export type LoanTotals = z.infer<typeof loanTotalsSchema>
export type DashboardOverview = z.infer<typeof dashboardOverviewSchema>
export type DashboardOverviewResponse = z.infer<typeof dashboardOverviewResponseSchema>
export type MyWork = z.infer<typeof myWorkSchema>
export type MyWorkResponse = z.infer<typeof myWorkResponseSchema>
export type LoanInvolvement = z.infer<typeof loanInvolvementSchema>
export type MyLoan = z.infer<typeof myLoanSchema>
export type MyLoansParams = z.infer<typeof myLoansParamsSchema>
export type MyLoansPage = z.infer<typeof myLoansPageSchema>
export type MyLoansResponse = z.infer<typeof myLoansResponseSchema>
