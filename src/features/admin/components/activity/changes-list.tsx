import { ArrowRight } from "lucide-react"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { ActivityLog } from "@/features/api/types/activity-logs/activity-logs.types"
import type { LoanStage } from "@/features/api/types/loans/loans.types"
import { formatNaira, nairaToKobo } from "@/lib/format/money"

/** Fields the API records in naira as decimal strings, e.g. amount, estimated_value, monthly_income. */
const MONEY_FIELD = /(^amount$|_amount$|_value$|_income$|_balance$)/

/** "interest_rate" → "Interest rate". */
function fieldLabel(field: string) {
  const words = field.replace(/_/g, " ")
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** A changed value as text: nothing as a dash, Yes and No, naira amounts formatted, and stages by name. */
function valueText(field: string, value: unknown) {
  if (value === null || value === undefined || value === "") return "—"
  if (typeof value === "boolean") return value ? "Yes" : "No"
  if (MONEY_FIELD.test(field) && !Number.isNaN(Number(value))) return formatNaira(nairaToKobo(Number(value)))
  if (field === "stage" && typeof value === "string" && value in LOAN_STAGE_LABELS) {
    return LOAN_STAGE_LABELS[value as LoanStage]
  }
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

/** Each changed field with its old and new value. Renders nothing when no field changed. */
export function ChangesList({ changes }: { changes: ActivityLog["changes"] }) {
  const entries = Object.entries(changes)
  if (entries.length === 0) return null
  return (
    <dl className="divide-y overflow-hidden rounded-lg border text-sm">
      {entries.map(([field, change]) => (
        <div key={field} className="grid gap-1 px-3 py-2 sm:grid-cols-[9rem_1fr] sm:gap-3">
          <dt className="text-muted-foreground">{fieldLabel(field)}</dt>
          <dd className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="break-all text-muted-foreground line-through decoration-muted-foreground/40">
              {valueText(field, change.from)}
            </span>
            <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" aria-label="changed to" />
            <span className="font-medium break-all">{valueText(field, change.to)}</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
