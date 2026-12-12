"use client"

import { AlertTriangle, Landmark, RefreshCw, Trash2 } from "lucide-react"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Tone } from "@/components/shared/tone"
import { Button } from "@/components/ui/button"
import type { StatementDetail } from "@/features/api/types/loans/loan-statements.types"
import { formatDate } from "@/lib/format/date"
import { formatNaira, nairaToKobo } from "@/lib/format/money"
import { PickFileButton } from "./pick-file-button"

/** The badge colour for how far reading a statement got. */
export const STATEMENT_TONE: Record<StatementDetail["status"], Tone> = {
  PENDING: "neutral",
  PROCESSING: "info",
  COMPLETED: "success",
  FAILED: "danger",
}

/** The bank and account the statement turned out to be for, or its file name until it's read. */
function titleOf(statement: StatementDetail): string {
  const account = [statement.bank_name, statement.account_number].filter(Boolean).join(" · ")
  return account || statement.file.file_name
}

/** The file (unless it's already the title), the period it covers and what was credited, as far as reading got. */
function detailOf(statement: StatementDetail): string {
  const parts: string[] = []
  if (titleOf(statement) !== statement.file.file_name) parts.push(statement.file.file_name)
  if (statement.period_start && statement.period_end) {
    parts.push(`${formatDate(statement.period_start)} – ${formatDate(statement.period_end)}`)
  }
  if (statement.total_credits) parts.push(`${formatNaira(nairaToKobo(Number(statement.total_credits)))} in credits`)
  if (parts.length === 0) return "Waiting to be read"
  return parts.join(" · ")
}

/** What the relationship officer may do to a statement, and why removing it may be blocked. */
export interface StatementActions {
  onReplace: (file: File) => void
  onRemove: () => Promise<void>
  /** Why it can't be removed (it's the last one), or null if it can. */
  cannotRemoveReason: string | null
  isBusy: boolean
  accept: string
}

/** One statement: its account, period and credits, how reading it went, and the R.O.'s actions while they hold it. */
export function StatementRow({ statement, actions }: { statement: StatementDetail; actions: StatementActions | null }) {
  return (
    <li className="flex flex-wrap items-start gap-4 px-6 py-3.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/[0.08] text-primary">
        <Landmark className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">{titleOf(statement)}</span>
          <ToneBadge tone={STATEMENT_TONE[statement.status]}>{statement.status_label}</ToneBadge>
        </div>
        <div className="truncate text-xs text-muted-foreground">{detailOf(statement)}</div>
        {statement.failure_reason && <p className="text-xs text-destructive">{statement.failure_reason}</p>}
        {statement.warnings.map((warning) => (
          <p key={warning} className="flex items-start gap-1.5 text-xs text-warning">
            <AlertTriangle className="mt-px size-3.5 shrink-0" aria-hidden /> {warning}
          </p>
        ))}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-1">
          <PickFileButton
            accept={actions.accept}
            onFile={actions.onReplace}
            disabled={actions.isBusy}
            variant="ghost"
            title="Upload a new file in place of this one"
          >
            <RefreshCw aria-hidden /> Replace
          </PickFileButton>
          <ConfirmDialog
            title="Remove this statement?"
            description="It stops counting towards the bank turnover, which is rebuilt from the statements left. The file is kept on record."
            confirmLabel="Remove statement"
            tone="destructive"
            onConfirm={actions.onRemove}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                disabled={actions.isBusy || actions.cannotRemoveReason !== null}
                title={actions.cannotRemoveReason ?? undefined}
              >
                <Trash2 aria-hidden /> Remove
              </Button>
            }
          />
        </div>
      )}
    </li>
  )
}
