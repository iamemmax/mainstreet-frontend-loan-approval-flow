"use client"

import { ArrowLeft, Lock } from "lucide-react"
import Link from "next/link"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useLoanProduct } from "@/features/api/loan-products/get-loan-product"
import { useLoan } from "@/features/api/loans/get-loan"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { useLoanAccess } from "../../hooks/use-loan-access"
import { STAGE_HOLDER } from "../../utils/loan-access"
import { formValuesFromLoan } from "./from-loan"
import { LoanApplicationForm } from "./loan-application-form"

/** Back to the application's page. */
function BackLink({ id }: { id: string }) {
  return (
    <Link
      href={`/applications/${id}`}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden /> Back to application
    </Link>
  )
}

/** Editing a booked application. Only the role of its current stage may; anyone else is told who has it. */
export function EditLoanApplication({ id }: { id: string }) {
  const { data: loan, isPending, error, refetch } = useLoan(id)
  if (error) {
    return (
      <div className="space-y-5">
        <BackLink id={id} />
        <Card>
          <ErrorState error={error} onRetry={() => refetch()} title="Couldn't open this application" />
        </Card>
      </div>
    )
  }
  if (isPending) return <Skeleton className="h-[32rem] w-full rounded-2xl" />
  return <EditWhenAllowed loan={loan} />
}

/** The form for whoever holds the application; a locked notice for everyone else. */
function EditWhenAllowed({ loan }: { loan: LoanDetail }) {
  const { canEdit } = useLoanAccess(loan)
  if (!canEdit) {
    const reason = cantEditReason(loan)
    return (
      <div className="space-y-5">
        <BackLink id={loan.id} />
        <Card>
          <EmptyState icon={<Lock aria-hidden />} title="You can't edit this application" description={reason} />
        </Card>
      </div>
    )
  }
  return <EditForm loan={loan} />
}

/** Why this user can't edit the application. */
function cantEditReason(loan: LoanDetail) {
  if (loan.status === "CANCELLED") return "It's cancelled, so it can't change any more."
  if (loan.stage === "RELATIONSHIP_OFFICER") return "Only the relationship officer who booked it can edit it."
  return `It's with ${STAGE_HOLDER[loan.stage]}. Only the relationship officer edits applications, while it's with them. Return it to them if something needs changing.`
}

/** Loads the product, whose category picks the segment, then opens the form on the booked application. */
function EditForm({ loan }: { loan: LoanDetail }) {
  const { data: product, isPending, error, refetch } = useLoanProduct(loan.loan_product.id)
  if (error) {
    return (
      <Card>
        <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load the loan product" />
      </Card>
    )
  }
  if (isPending) return <Skeleton className="h-[32rem] w-full rounded-2xl" />
  return <LoanApplicationForm editing={{ loan, values: formValuesFromLoan(loan, product.category) }} />
}
