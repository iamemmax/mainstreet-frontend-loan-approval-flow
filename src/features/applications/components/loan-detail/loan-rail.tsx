"use client"

import { Ban, Eye, Pencil, Send, Undo2, Vote } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"
import { MoneyText } from "@/components/shared/money-text"
import { Button } from "@/components/ui/button"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatDate } from "@/lib/format/date"
import { nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { useLoanAccess } from "../../hooks/use-loan-access"
import { useLoanVerification } from "../../hooks/use-loan-verification"
import { useLoanRoute } from "../../hooks/use-loan-route"
import { SEND_TO_LABEL, STAGE_HOLDER } from "../../utils/loan-access"
import { isIdentityCheckStage } from "../../utils/loan-route"
import { useCounterOffers } from "@/features/api/loans/list-counter-offers"
import { LoanIdentityPhotos } from "../loans/loan-identity"
import { flatRepayment } from "../loans/repayment"
import { nameOf } from "./format"
import { CommentComposer, LoanCommentList } from "./loan-comments"
import { counterOfferHold } from "./tabs/counter-offers/counter-offer-rules"
import type { LoanMove } from "./move-loan-dialog"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"

/** What can happen to an application from the actions panel. "vote" opens the MCC votes. */
export type LoanAction = LoanMove | "cancel" | "vote"

/** When and why it was cancelled. */
function CancelledNote({ loan }: { loan: LoanDetail }) {
  return (
    <p className="text-sm text-muted-foreground">
      Cancelled{loan.cancelled_at && ` on ${formatDate(loan.cancelled_at, "d MMM yyyy")}`}
      {loan.cancelled_by && ` by ${nameOf(loan.cancelled_by)}`}.
      {loan.cancellation_reason && <span className="mt-1 block text-foreground">{loan.cancellation_reason}</span>}
    </p>
  )
}

/**
 * Sends the application to the next stage. From the identity check, only once every check has run and none failed,
 * and from the credit analyst only once any counter offer is accepted; until then it says so instead.
 */
function SendOnButton({ loan, onAction }: { loan: LoanDetail; onAction: (action: LoanAction) => void }) {
  const { next } = useLoanRoute(loan)
  const button = (
    <Button className="w-full" onClick={() => onAction("advance")}>
      <Send aria-hidden /> {next ? SEND_TO_LABEL[next] : "Send on"}
    </Button>
  )
  if (loan.stage === "CREDIT_ANALYST") return <SendOnAfterCounterOffer loan={loan} button={button} />
  if (!isIdentityCheckStage(loan.stage)) return button
  return <SendOnAfterChecks loan={loan} next={next ? STAGE_HOLDER[next] : "the next stage"} button={button} />
}

/** The send-on button at the credit analyst, shown unless the latest counter offer still waits on the applicant. */
function SendOnAfterCounterOffer({ loan, button }: { loan: LoanDetail; button: ReactNode }) {
  const { data: offers, isPending } = useCounterOffers(loan.id)
  if (isPending) return null
  const hold = counterOfferHold(offers ?? [])
  if (!hold) return button
  return <p className="rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">{hold}</p>
}

/** The send-on button at the identity check, shown once the checks are done. `next` is who gets it. */
function SendOnAfterChecks({ loan, next, button }: { loan: LoanDetail; next: string; button: ReactNode }) {
  const { isComplete, tally, othersFailed } = useLoanVerification(loan)
  if (isComplete) return button
  const hasFailures = tally.failed > 0 || othersFailed > 0
  const reason = hasFailures ? "Some checks failed. Return it, or resolve them" : "Run the checks"
  return (
    <p className="rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
      {reason} before sending it to {next}.
    </p>
  )
}

/**
 * What this user can do now. Only the role of the application's current stage gets actions; everyone else sees
 * who has it.
 */
export function LoanActions({ loan, onAction }: { loan: LoanDetail; onAction: (action: LoanAction) => void }) {
  const access = useLoanAccess(loan)
  if (loan.status === "CANCELLED") return <CancelledNote loan={loan} />
  if (!access.isMine) {
    return (
      <p className="flex gap-2 text-sm text-muted-foreground">
        <Eye className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>It&apos;s with {STAGE_HOLDER[loan.stage]}. You can view it; only they can act on it.</span>
      </p>
    )
  }
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">It&apos;s with you, as {LOAN_STAGE_LABELS[loan.stage]}.</p>
      {access.canAdvance && <SendOnButton loan={loan} onAction={onAction} />}
      {access.canVote && (
        <Button className="w-full" onClick={() => onAction("vote")}>
          <Vote aria-hidden /> Vote on this application
        </Button>
      )}
      {access.canEdit && (
        <Button variant="outline" className="w-full" asChild>
          <Link href={`/applications/${loan.id}/edit`}>
            <Pencil aria-hidden /> Edit application
          </Link>
        </Button>
      )}
      {/* Return and Cancel share a row; Cancel fills it when there's nothing to return. */}
      <div className="flex gap-2">
        {access.canReturn && (
          <Button variant="outline" className="flex-1" onClick={() => onAction("return")}>
            <Undo2 aria-hidden /> Return
          </Button>
        )}
        {access.canCancel && (
          <Button
            variant="outline"
            className="flex-1 text-destructive hover:text-destructive"
            onClick={() => onAction("cancel")}
          >
            <Ban aria-hidden /> Cancel
          </Button>
        )}
      </div>
    </div>
  )
}

/** The panel beside the page: identity, the actions, what the loan costs, then the comments. */
export function LoanRail({
  loan,
  onAction,
  className,
}: {
  loan: LoanDetail
  onAction: (action: LoanAction) => void
  className?: string
}) {
  const repayment = flatRepayment(loan.amount, loan.tenor_months, loan.interest_rate)
  const pricing: [string, ReactNode][] = [
    ["Principal", <MoneyText key="principal" value={nairaToKobo(Number(loan.amount))} />],
    ["Rate", `${Number(loan.interest_rate).toFixed(2)}% flat a month`],
    ["Interest", <MoneyText key="interest" value={repayment.interest} />],
  ]
  return (
    <aside
      aria-label="Review panel"
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_1px_2px_0_rgb(16_24_40/0.04)]",
        className,
      )}
    >
      {/* Everything but the comment box scrolls, so the box stays at the bottom of the panel. */}
      <div className="min-h-0 flex-1 divide-y divide-border/70 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
        <div className="px-5 py-5">
          <h2 className="mb-3 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
            Identity check
          </h2>
          <LoanIdentityPhotos />
        </div>
        <div className="px-5 py-5">
          <h2 className="mb-3 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">Actions</h2>
          <LoanActions loan={loan} onAction={onAction} />
        </div>
        <div className="px-5 py-5">
          <h2 className="text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">Pricing</h2>
          <div className="mt-3">
            <MoneyText value={repayment.monthly} className="text-2xl font-bold tracking-tight" />
            <div className="text-xs text-muted-foreground">a month for {loan.tenor_months} months</div>
          </div>
          <dl className="mt-4 space-y-2.5 text-sm">
            {pricing.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 border-t pt-2.5">
              <dt className="text-muted-foreground">Total repayable</dt>
              <dd className="font-semibold">
                <MoneyText value={repayment.total} />
              </dd>
            </div>
          </dl>
        </div>
        <LoanCommentList loan={loan} />
      </div>
      <CommentComposer loanId={loan.id} />
    </aside>
  )
}
