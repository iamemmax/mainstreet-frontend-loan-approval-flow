"use client"

import { ErrorState } from "@/components/shared/empty-state"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useLoanCreditReport } from "@/features/api/loans/loan-credit-report"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { CreditHistoryTab } from "../../detail/tabs/credit-history-tab"

/** The borrower's credit report, laid out like the workflow page's; it arrives once the application is in verification. */
export function CreditTab({ loan }: { loan: LoanDetail }) {
  const { data: report, isPending, error, refetch } = useLoanCreditReport(loan)
  if (error) {
    return (
      <Card>
        <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load the credit report" />
      </Card>
    )
  }
  if (isPending) return <Skeleton className="h-80 w-full rounded-2xl" />
  return <CreditHistoryTab history={report} />
}
