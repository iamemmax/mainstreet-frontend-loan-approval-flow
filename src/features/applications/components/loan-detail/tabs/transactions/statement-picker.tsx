"use client"

import { Landmark } from "lucide-react"
import type { StatementDetail } from "@/features/api/types/loans/loan-statements.types"
import { formatNaira, nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"

/** "•••• 6789", or nothing when the account number wasn't found. */
function maskedAccount(statement: StatementDetail): string {
  if (!statement.account_number) return ""
  return `•••• ${statement.account_number.slice(-4)}`
}

/** The statement's turnover as "₦13,850,000", or a dash. */
function turnover(statement: StatementDetail): string {
  if (statement.total_turnover === null) return "—"
  return formatNaira(nairaToKobo(Number(statement.total_turnover)))
}

/** One tile per read statement: its bank, account and turnover. Picking one shows its transactions. */
export function StatementPicker({
  statements,
  selectedId,
  onSelect,
}: {
  statements: StatementDetail[]
  selectedId: string
  onSelect: (id: string) => void
}) {
  return (
    <div role="radiogroup" aria-label="Statement" className="grid gap-3 sm:grid-cols-2 @3xl:grid-cols-3">
      {statements.map((statement) => {
        const isSelected = statement.id === selectedId
        return (
          <button
            key={statement.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onSelect(statement.id)}
            className={cn(
              "flex items-start gap-3 rounded-xl border bg-card p-4 text-left transition-colors outline-none hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring",
              isSelected && "border-primary bg-primary/[0.04] ring-1 ring-primary",
            )}
          >
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground",
                isSelected && "bg-primary text-primary-foreground",
              )}
            >
              <Landmark className="size-4" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">
                {statement.bank_name || statement.file.file_name}
              </span>
              <span className="block truncate font-mono text-xs text-muted-foreground">
                {maskedAccount(statement) || statement.account_name}
              </span>
              <span className="mt-2 block text-xs text-muted-foreground">
                Turnover <span className="font-semibold text-foreground tabular-nums">{turnover(statement)}</span>
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
