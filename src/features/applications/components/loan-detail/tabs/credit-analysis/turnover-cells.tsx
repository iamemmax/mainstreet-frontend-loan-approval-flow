"use client"

import { AlertTriangle, OctagonAlert, Trash2 } from "lucide-react"
import { useWatch } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { formatCount, formatNaira, nairaToKobo, pluralize } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import type { AccountFlag } from "../../../../utils/statement-warnings"
import { AnalysisInput } from "./fields"
import type { AppraisalFormValues } from "./schema"

/** Naira as "₦1,200,000", or a dash for nothing. */
export function money(naira: number | null): string {
  return naira ? formatNaira(nairaToKobo(naira)) : "—"
}

/** A count, or a dash for nothing. */
export function count(value: number | null): string {
  return value ? formatCount(Math.round(value)) : "—"
}

/** Each flag's column tint: red through an account in someone else's name. */
export const COLUMN_TONE = {
  mismatch: "bg-destructive/[0.08]",
  warning: "",
  clear: "",
} as const

/** The flag's badge colours. */
const BADGE_TONE = {
  mismatch: "border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/15",
  warning: "border-warning/35 bg-warning/10 text-warning hover:bg-warning/15",
} as const

/** A badge under an account's heading when its statement needs checking; it opens the warnings. */
export function AccountFlagBadge({ accountFlag }: { accountFlag: AccountFlag | undefined }) {
  if (!accountFlag || accountFlag.flag === "clear") return null
  const isMismatch = accountFlag.flag === "mismatch"
  const Icon = isMismatch ? OctagonAlert : AlertTriangle
  const label = isMismatch ? "Name doesn't match" : pluralize(accountFlag.warnings.length, "warning")
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "mt-1.5 inline-flex h-6 items-center gap-1 rounded-full border px-2 text-[11px] font-semibold whitespace-nowrap",
            BADGE_TONE[accountFlag.flag],
          )}
        >
          <Icon className="size-3" aria-hidden /> {label} · View
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 space-y-2 text-xs">
        <p className="font-semibold">What the statement analysis found</p>
        <ul className="space-y-1.5">
          {accountFlag.warnings.map((warning) => (
            <li key={warning} className="flex items-start gap-1.5">
              <span aria-hidden className="mt-1.5 size-1 shrink-0 rounded-full bg-current" />
              {warning}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

/**
 * One account's heading: the bank and account number as read from the statements, or typed in (with a remove
 * button) for an account the analyst added by hand.
 */
export function AccountHeading({
  index,
  isFromStatements,
  isEditable,
  onRemove,
}: {
  index: number
  isFromStatements: boolean
  isEditable: boolean
  onRemove: () => void
}) {
  const path = `accounts.${index}` as const
  const account = useWatch<AppraisalFormValues, typeof path>({ name: path })
  if (isFromStatements || !isEditable) {
    return (
      <>
        <div className="font-medium text-foreground">{account?.bank_name || "Bank"}</div>
        <div className="font-normal tabular-nums">{account?.account_number || "—"}</div>
      </>
    )
  }
  return (
    <div className="flex items-start gap-1">
      <div className="min-w-0 flex-1 space-y-1 font-normal">
        <AnalysisInput name={`${path}.bank_name`} label="Bank" placeholder="Bank" />
        <AnalysisInput name={`${path}.account_number`} label="Account number" kind="digits" placeholder="Account no." />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 text-muted-foreground"
        onClick={onRemove}
        aria-label={`Remove account ${index + 1}`}
      >
        <Trash2 aria-hidden />
      </Button>
    </div>
  )
}

/** The inflow and count headings under each bank. */
export function SubHeadings({ tone = "" }: { tone?: string }) {
  return (
    <>
      <th scope="col" className={cn("px-2 pb-2 text-left font-normal", tone)}>
        Inflow (₦)
      </th>
      <th scope="col" className={cn("border-r px-2 pb-2 text-left font-normal", tone)}>
        Count
      </th>
    </>
  )
}

/** One account's inflow and count for one month: as read from the statements, or typed in for a month they missed. */
export function BankMonthCells({
  bankIndex,
  monthIndex,
  isLocked,
  tone,
}: {
  bankIndex: number
  monthIndex: number
  isLocked: boolean
  /** The column's tint, from its statement's flag. */
  tone: string
}) {
  const path = `accounts.${bankIndex}.months.${monthIndex}` as const
  const values = useWatch<AppraisalFormValues, typeof path>({ name: path })
  if (isLocked) {
    return (
      <>
        <td className={cn("px-2 py-1.5 tabular-nums", tone)}>{money(Number(values?.inflow) || null)}</td>
        <td className={cn("w-24 border-r px-2 py-1.5 tabular-nums", tone)}>
          {count(Number(values?.transaction_count) || null)}
        </td>
      </>
    )
  }
  return (
    <>
      <td className={cn("px-2 py-1.5", tone)}>
        <AnalysisInput name={`${path}.inflow`} label="Inflow" kind="amount" placeholder="Not covered" />
      </td>
      <td className={cn("w-24 border-r px-2 py-1.5", tone)}>
        <AnalysisInput name={`${path}.transaction_count`} label="Count" kind="amount" />
      </td>
    </>
  )
}
