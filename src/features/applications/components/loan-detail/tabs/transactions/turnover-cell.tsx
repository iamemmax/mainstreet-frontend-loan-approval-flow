"use client"

import { toast } from "sonner"
import { ToneBadge } from "@/components/shared/status-badge"
import { Switch } from "@/components/ui/switch"
import { useStatementTurnoverAction } from "@/features/api/loans/statement-turnover-action"
import type { StatementTransaction } from "@/features/api/types/loans/loan-statements.types"

/** Whether an inflow counts in the turnover, read only. Debits never count, so they show nothing. */
export function TurnoverBadge({ transaction }: { transaction: StatementTransaction }) {
  if (!transaction.counts_as_inflow) return null
  if (transaction.turnover_status === "INCLUDED") return <ToneBadge tone="success">Included</ToneBadge>
  return <ToneBadge tone="neutral">Left out</ToneBadge>
}

/** The words beside the switch. */
function switchLabel(isSaving: boolean, isIncluded: boolean): string {
  if (isSaving) return "Saving…"
  return isIncluded ? "Included" : "Left out"
}

/**
 * The credit analyst's switch for an inflow: on counts it in the turnover, off leaves it out (a loan, a transfer from
 * the applicant's own account). The turnover and the appraisal are worked out again on each change.
 */
export function TurnoverSwitch({
  loanId,
  statementId,
  transaction,
  turnoverAction,
}: {
  loanId: string
  statementId: string
  transaction: StatementTransaction
  turnoverAction: ReturnType<typeof useStatementTurnoverAction>
}) {
  if (!transaction.counts_as_inflow) return null
  const isIncluded = transaction.turnover_status === "INCLUDED"
  const isSaving = turnoverAction.isPending && turnoverAction.variables?.transactionId === transaction.id

  const onChange = (include: boolean) => {
    turnoverAction.mutate(
      {
        id: loanId,
        statementId,
        transactionId: transaction.id,
        turnoverStatus: include ? "INCLUDED" : "NOT_INCLUDED",
      },
      {
        onSuccess: () =>
          toast.success(include ? "Included in the turnover" : "Left out of the turnover", {
            description: "The bank turnover and the appraisal figures have been worked out again.",
          }),
      },
    )
  }

  return (
    <label className="flex items-center gap-2 text-xs">
      <Switch
        checked={isIncluded}
        onCheckedChange={onChange}
        disabled={turnoverAction.isPending}
        aria-label={`Count ${transaction.description || "this inflow"} in the turnover`}
      />
      <span className={isIncluded ? "text-foreground" : "text-muted-foreground"}>
        {switchLabel(isSaving, isIncluded)}
      </span>
    </label>
  )
}
