"use client"

import { BadgeCheck, Ban, Banknote, ChevronsUp, Eye, Pencil, Send, Undo2 } from "lucide-react"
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
import { SEND_TO_LABEL, STAGE_HOLDER, type LoanAccess } from "../../utils/loan-access"
import { isIdentityCheckStage } from "../../utils/loan-route"
import { flatRepayment } from "../loans/repayment"
import { nameOf } from "./format"
import { LoanNotes } from "./loan-notes"
import type { LoanMove } from "./move-loan-dialog"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"

/** What can happen to an application from the actions panel. */
export type LoanAction = LoanMove | "cancel"

/** When it was disbursed, and by whom. */
function DisbursedNote({ loan }: { loan: LoanDetail }) {
  return (
    <p className="text-sm text-muted-foreground">
      Disbursed{loan.disbursed_at && ` on ${formatDate(loan.disbursed_at, "d MMM yyyy")}`}
      {loan.disbursed_by && ` by ${nameOf(loan.disbursed_by)}`}.
    </p>
  )
}

/** The committee and disbursement decisions this user can take, each a full-width button. */
function DecisionButtons({ loan, onAction }: { loan: LoanDetail; onAction: (action: LoanAction) => void }) {
  const access = useLoanAccess(loan)
  const awaitingApplicant = loan.stage === "PENDING_APPROVAL"
  return (
    <>
      {access.canFinalApprove && (
        <Button className="h-10 w-full" onClick={() => onAction("final-approval")}>
          <BadgeCheck aria-hidden /> Give final approval
        </Button>
      )}
      {access.canRecommend && (
        <Button
          className="h-10 w-full"
          variant={access.canFinalApprove ? "outline" : "default"}
          onClick={() => onAction("recommend")}
        >
          <ChevronsUp aria-hidden /> Recommend to MCC level {(loan.mcc_stage ?? 1) + 1}
        </Button>
      )}
      {access.canDisburse && (
        <Button className="h-10 w-full" onClick={() => onAction("disburse")}>
          <Banknote aria-hidden /> Disburse
        </Button>
      )}
      {awaitingApplicant && (
        <p className="rounded-lg bg-muted/60 px-3 py-2.5 text-xs text-muted-foreground">
          {loan.applicant_response === "DECLINED"
            ? "The applicant declined the offer. Return it, or cancel it."
            : "Waiting for the applicant to answer the loan offer."}
        </p>
      )}
    </>
  )
}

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
 * Sends the application to the next stage. From the identity check, only once every check has run and none failed;
 * until then it says so instead.
 */
function SendOnButton({ loan, onAction }: { loan: LoanDetail; onAction: (action: LoanAction) => void }) {
  const { next } = useLoanRoute(loan)
  const button = (
    <Button className="h-10 w-full" onClick={() => onAction("advance")}>
      <Send aria-hidden /> {next ? SEND_TO_LABEL[next] : "Send on"}
    </Button>
  )
  if (!isIdentityCheckStage(loan.stage)) return button
  return <SendOnAfterChecks loan={loan} next={next ? STAGE_HOLDER[next] : "the next stage"} button={button} />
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

/** The stage as its holder sees it: "MCC level 2" at MCC, "Approver" while the applicant answers. */
function holderLabel(loan: LoanDetail): string {
  if (loan.stage === "MCC" && loan.mcc_stage) return `MCC level ${loan.mcc_stage}`
  if (loan.stage === "PENDING_APPROVAL") return "Approver"
  return LOAN_STAGE_LABELS[loan.stage]
}

/** Whose turn it is, as a quiet status line: a green dot when it's yours, an eye when you're only viewing. */
function TurnLine({ isMine, children }: { isMine: boolean; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 text-sm">
      {isMine ? (
        <span aria-hidden className="relative mt-1.5 flex size-2 shrink-0">
          <span className="absolute inset-0 animate-ping rounded-full bg-success/50" />
          <span className="relative size-2 rounded-full bg-success" />
        </span>
      ) : (
        <Eye className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      )}
      <span className={isMine ? "text-foreground" : "text-muted-foreground"}>{children}</span>
    </div>
  )
}

/** Return and Cancel: rarer choices, so they sit side by side as smaller buttons below the main action. */
function SideActions({ access, onAction }: { access: LoanAccess; onAction: (action: LoanAction) => void }) {
  if (!access.canReturn && !access.canCancel) return null
  return (
    <div className="flex gap-2 *:flex-1">
      {access.canReturn && (
        <Button variant="outline" onClick={() => onAction("return")}>
          <Undo2 aria-hidden /> Return
        </Button>
      )}
      {access.canCancel && (
        <Button
          variant="outline"
          className="text-destructive hover:border-destructive/30 hover:bg-destructive/[0.06] hover:text-destructive"
          onClick={() => onAction("cancel")}
        >
          <Ban aria-hidden /> Cancel
        </Button>
      )}
    </div>
  )
}

/**
 * What this user can do now. Only the role of the application's current stage gets actions; everyone else sees
 * who has it.
 */
export function LoanActions({ loan, onAction }: { loan: LoanDetail; onAction: (action: LoanAction) => void }) {
  const access = useLoanAccess(loan)
  if (loan.status === "CANCELLED") return <CancelledNote loan={loan} />
  if (loan.status === "DISBURSED") return <DisbursedNote loan={loan} />
  if (!access.isMine) {
    return (
      <TurnLine isMine={false}>
        It&apos;s with {STAGE_HOLDER[loan.stage]}. You can view it; only they can act on it.
      </TurnLine>
    )
  }
  return (
    <div className="space-y-4">
      <TurnLine isMine>
        With you, as <span className="font-medium">{holderLabel(loan)}</span>
      </TurnLine>
      <div className="space-y-2">
        <DecisionButtons loan={loan} onAction={onAction} />
        {access.canAdvance && <SendOnButton loan={loan} onAction={onAction} />}
        {access.canEdit && (
          <Button variant="outline" className="h-10 w-full" asChild>
            <Link href={`/applications/${loan.id}/edit`}>
              <Pencil aria-hidden /> Edit application
            </Link>
          </Button>
        )}
        <SideActions access={access} onAction={onAction} />
      </div>
    </div>
  )
}

/** The panel beside the page: the actions, what the loan costs, then the comments. */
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
        <LoanNotes loan={loan} />
      </div>
    </aside>
  )
}
