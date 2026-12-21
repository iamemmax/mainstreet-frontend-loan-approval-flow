"use client"

import { useState } from "react"
import { AlertTriangle, ChevronDown, OctagonAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { StatementDetail } from "@/features/api/types/loans/loan-statements.types"
import { pluralize } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { isNameMismatch, statementFlag } from "../../../../../utils/statement-warnings"

/** The callout's colours: red when the statement can't be relied on at all, amber when it needs checking. */
const CALLOUT_TONE = {
  mismatch: "border-destructive/30 bg-destructive/[0.06] text-destructive",
  warning: "border-warning/35 bg-warning/[0.08] text-warning",
} as const

/** The callout's one-line headline, so the worst finding is read first. */
function headlineOf(statement: StatementDetail): string {
  if (statement.status === "FAILED") return "Couldn't be read"
  const others = statement.warnings.filter((warning) => !isNameMismatch(warning)).length
  if (others < statement.warnings.length) {
    const more = others > 0 ? `, and ${pluralize(others, "other warning")}` : ""
    return `The account name doesn't match the applicant${more}`
  }
  return `${pluralize(statement.warnings.length, "warning")}: check before relying on this statement`
}

/**
 * What went wrong reading a statement, as a coloured callout: red for a failed reading or an account in another
 * name, amber for anything else. The details open with View.
 */
export function StatementWarnings({ statement }: { statement: StatementDetail }) {
  const [isOpen, setIsOpen] = useState(false)
  const flag = statementFlag(statement)
  if (flag === "clear") return null
  const details = statement.failure_reason ? [statement.failure_reason, ...statement.warnings] : statement.warnings
  const Icon = flag === "mismatch" ? OctagonAlert : AlertTriangle

  return (
    <div className={cn("mt-2 rounded-lg border px-3 py-2", CALLOUT_TONE[flag])}>
      <div className="flex items-center gap-2">
        <Icon className="size-4 shrink-0" aria-hidden />
        <span className="flex-1 text-xs font-semibold">{headlineOf(statement)}</span>
        {details.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 bg-card text-xs"
            aria-expanded={isOpen}
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? "Hide" : "View"}
            <ChevronDown className={cn("transition-transform", isOpen && "rotate-180")} aria-hidden />
          </Button>
        )}
      </div>
      {isOpen && (
        <ul className="mt-2 space-y-1.5 border-t border-current/15 pt-2">
          {details.map((detail) => (
            <li key={detail} className="flex items-start gap-1.5 text-xs text-foreground">
              <span aria-hidden className="mt-1.5 size-1 shrink-0 rounded-full bg-current" />
              {detail}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
