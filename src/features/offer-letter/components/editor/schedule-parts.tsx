"use client"

import { format } from "date-fns"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { money, type ScheduleRow } from "../../utils/letter-figures"
import { FieldRow, TextField } from "./letter-fields"

/** The worked-out schedule, read-only, as it will print. */
export function WorkedOutTable({ rows }: { rows: ScheduleRow[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <table className="w-full text-xs tabular-nums">
        <thead className="bg-muted/60 text-left text-muted-foreground">
          <tr>
            {["#", "Due", "Principal", "Interest", "Total"].map((heading, index) => (
              <th key={heading} className={cn("px-2.5 py-2 font-medium", index > 1 && "text-right")}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row) => (
            <tr key={row.number}>
              <td className="px-2.5 py-1.5 text-muted-foreground">{row.number}</td>
              <td className="px-2.5 py-1.5 whitespace-nowrap">{format(row.dueDate, "d MMM yyyy")}</td>
              <td className="px-2.5 py-1.5 text-right">{money(row.principal)}</td>
              <td className="px-2.5 py-1.5 text-right">{money(row.interest)}</td>
              <td className="px-2.5 py-1.5 text-right font-medium">{money(row.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface InstalmentCardProps {
  index: number
  /** The instalment's total as it will print, or null while its figures aren't complete. */
  total: string | null
  onRemove: () => void
}

/** One instalment to edit: its due date, principal and interest, with its total and a way to remove it. */
export function InstalmentCard({ index, total, onRemove }: InstalmentCardProps) {
  return (
    <div className="rounded-xl border bg-card p-3.5 shadow-[0_1px_2px_0_rgb(16_24_40/0.04)]">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/[0.08] text-[11px] font-semibold text-primary tabular-nums">
          {index + 1}
        </span>
        <span className="flex-1 text-sm font-medium">Instalment {index + 1}</span>
        <span className="text-sm font-semibold tabular-nums">{total ?? "—"}</span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
          aria-label={`Remove instalment ${index + 1}`}
          onClick={onRemove}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>
      <div className="space-y-3">
        <TextField name={`instalments.${index}.dueDate`} label="Due date" type="date" />
        <FieldRow>
          <TextField name={`instalments.${index}.principal`} label="Principal" prefix="₦" inputMode="decimal" />
          <TextField name={`instalments.${index}.interest`} label="Interest" prefix="₦" inputMode="decimal" />
        </FieldRow>
      </div>
    </div>
  )
}

interface ScheduleTotalsProps {
  totals: { principal: number; interest: number; total: number }
  /** The facility amount in kobo, which the principal should add up to. */
  amount: number
}

/** "₦1,000.00 short of" or "₦1,000.00 over" the amount, when the principal doesn't add up to it. */
function principalGap(principal: number, amount: number): string | null {
  if (principal === amount) return null
  const gap = money(Math.abs(amount - principal))
  return principal < amount ? `${gap} short of the amount` : `${gap} over the amount`
}

/** The edited schedule's totals, and a warning when its principal doesn't add up to the facility amount. */
export function ScheduleTotals({ totals, amount }: ScheduleTotalsProps) {
  const gap = principalGap(totals.principal, amount)
  const lines: [string, string][] = [
    ["Principal", money(totals.principal)],
    ["Interest", money(totals.interest)],
    ["Total payable", money(totals.total)],
  ]
  return (
    <div className="rounded-xl border bg-card p-3.5 text-sm">
      <dl className="space-y-1.5">
        {lines.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 last:border-t last:pt-1.5 last:font-semibold">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {gap && (
        <p className="mt-3 rounded-md bg-amber-50 px-2.5 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          The principal is {gap} ({money(amount)}). Check the instalments before you save.
        </p>
      )}
    </div>
  )
}
