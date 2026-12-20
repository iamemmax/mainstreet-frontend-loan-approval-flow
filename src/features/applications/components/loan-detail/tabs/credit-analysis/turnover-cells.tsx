"use client"

import { Trash2 } from "lucide-react"
import { useWatch } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { formatCount, formatNaira, nairaToKobo } from "@/lib/format/money"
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
export function SubHeadings() {
  return (
    <>
      <th scope="col" className="px-2 pb-2 text-left font-normal">
        Inflow (₦)
      </th>
      <th scope="col" className="border-r px-2 pb-2 text-left font-normal">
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
}: {
  bankIndex: number
  monthIndex: number
  isLocked: boolean
}) {
  const path = `accounts.${bankIndex}.months.${monthIndex}` as const
  const values = useWatch<AppraisalFormValues, typeof path>({ name: path })
  if (isLocked) {
    return (
      <>
        <td className="px-2 py-1.5 tabular-nums">{money(Number(values?.inflow) || null)}</td>
        <td className="w-24 border-r px-2 py-1.5 tabular-nums">{count(Number(values?.transaction_count) || null)}</td>
      </>
    )
  }
  return (
    <>
      <td className="px-2 py-1.5">
        <AnalysisInput name={`${path}.inflow`} label="Inflow" kind="amount" placeholder="Not covered" />
      </td>
      <td className="w-24 border-r px-2 py-1.5">
        <AnalysisInput name={`${path}.transaction_count`} label="Count" kind="amount" />
      </td>
    </>
  )
}
