"use client"

import { Landmark } from "lucide-react"
import { useFieldArray, useFormContext, useWatch } from "react-hook-form"
import { EmptyState } from "@/components/shared/empty-state"
import type { BankTurnoverVersion } from "@/features/api/types/loans/appraisal-analysis.types"
import { formatDateTime } from "@/lib/format/date"
import { formatCount, formatNaira, nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { monthLabel, turnoverSummary, type TurnoverTotals } from "../../../../utils/credit-analysis"
import { AnalysisInput } from "./fields"
import type { AppraisalFormValues } from "./schema"
import { SHEET_HEAD, SHEET_TOTAL } from "./sheet-section"

/** Naira as "₦1,200,000", or a dash for nothing. */
function money(naira: number | null): string {
  return naira ? formatNaira(nairaToKobo(naira)) : "—"
}

/** A count, or a dash for nothing. */
function count(value: number | null): string {
  return value ? formatCount(Math.round(value)) : "—"
}

/** The total and average rows' cells for one set of totals: inflow, then count. */
function TotalCells({ totals, row }: { totals: TurnoverTotals; row: "total" | "average" }) {
  const inflow = row === "total" ? totals.inflow : totals.averageInflow
  const credits = row === "total" ? totals.count : totals.averageCount
  return (
    <>
      <td className="px-2 py-2 tabular-nums">{money(inflow)}</td>
      <td className="border-r px-2 py-2 tabular-nums">{count(credits)}</td>
    </>
  )
}

/** Where the turnover on show came from: the analysed statements, or the analyst filling gaps, and when. */
function versionLine(version: BankTurnoverVersion): string {
  const when = formatDateTime(version.created_at)
  if (version.source === "STATEMENT_ANALYSIS")
    return `Version ${version.version} · built from the statements on ${when}`
  const who = version.created_by ? `${version.created_by.first_name} ${version.created_by.last_name}`.trim() : null
  return `Version ${version.version} · gaps filled${who ? ` by ${who}` : ""} on ${when}`
}

/** True when the statements gave this account a figure for this month; only the gaps are typed in. */
function isFromStatements(fromStatements: BankTurnoverVersion | undefined, accountIndex: number, month: string) {
  const account = fromStatements?.accounts[accountIndex]
  const entry = account?.months.find((candidate) => candidate.month === month)
  return entry !== undefined && entry.inflow !== null
}

/**
 * Business credits into each of the applicant's bank accounts over the six months before they applied, every month
 * consolidated; the consolidated average is the appraisal's average monthly turnover. The accounts and their figures
 * come from the analysed statements: the analyst only fills in a month a statement didn't cover.
 */
export function BankTurnover({
  months,
  active,
  fromStatements,
}: {
  months: string[]
  /** The version the figures use. */
  active: BankTurnoverVersion | undefined
  /** The latest version built from the statements: its figures can't be typed over. */
  fromStatements: BankTurnoverVersion | undefined
}) {
  const { control } = useFormContext<AppraisalFormValues>()
  const banks = useFieldArray({ control, name: "accounts" })
  const values = useWatch({ control, name: "accounts" }) ?? []
  const summary = turnoverSummary(values)
  const peak = Math.max(...summary.consolidated.map((month) => month.inflow), 1)

  if (!active || banks.fields.length === 0) {
    return (
      <EmptyState
        icon={<Landmark aria-hidden />}
        title="No bank turnover yet"
        description="It's built from the applicant's statements once they've been read. The relationship officer adds the statements."
      />
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">{versionLine(active)}</p>
      <div className="overflow-x-auto rounded-xl border border-border/80">
        <table className="w-full min-w-[44rem] text-sm">
          <thead className={SHEET_HEAD}>
            <tr>
              <th scope="col" rowSpan={2} className="border-r px-3 py-2 text-left font-medium">
                Month
              </th>
              {banks.fields.map((field, index) => (
                <th key={field.id} scope="colgroup" colSpan={2} className="border-r px-2 pt-2 pb-1 text-left">
                  <div className="font-medium text-foreground">{values[index]?.bank_name || "Bank"}</div>
                  <div className="font-normal tabular-nums">{values[index]?.account_number || "—"}</div>
                </th>
              ))}
              <th
                scope="colgroup"
                colSpan={2}
                className="bg-primary/[0.06] px-2 pt-2 pb-1 text-left font-semibold text-foreground"
              >
                Consolidated
              </th>
            </tr>
            <tr>
              {[...banks.fields.map((field) => field.id), "consolidated"].map((key) => (
                <SubHeadings key={key} />
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {months.map((month, monthIndex) => {
              const consolidated = summary.consolidated[monthIndex]
              return (
                <tr key={month}>
                  <th scope="row" className="border-r px-3 py-1.5 text-left font-medium whitespace-nowrap">
                    {monthLabel(month)}
                  </th>
                  {banks.fields.map((field, bankIndex) => (
                    <BankMonthCells
                      key={field.id}
                      bankIndex={bankIndex}
                      monthIndex={monthIndex}
                      isLocked={isFromStatements(fromStatements, bankIndex, month)}
                    />
                  ))}
                  <td className="bg-primary/[0.03] px-2 py-1.5">
                    <div className="space-y-1">
                      <span className="block tabular-nums">{money(consolidated?.inflow ?? 0)}</span>
                      <span aria-hidden className="block h-1 rounded-full bg-muted">
                        <span
                          className="block h-full rounded-full bg-primary/70"
                          style={{ width: `${((consolidated?.inflow ?? 0) / peak) * 100}%` }}
                        />
                      </span>
                    </div>
                  </td>
                  <td className="bg-primary/[0.03] px-2 py-1.5 tabular-nums">{count(consolidated?.count ?? 0)}</td>
                </tr>
              )
            })}
          </tbody>
          <tfoot className={SHEET_TOTAL}>
            {(["total", "average"] as const).map((row) => (
              <tr key={row} className={cn(row === "average" && "text-primary")}>
                <th scope="row" className="border-r px-3 py-2 text-left">
                  {row === "total" ? "Total" : "Monthly average (÷ 6)"}
                </th>
                {summary.perAccount.map((totals, index) => (
                  <TotalCells key={banks.fields[index]?.id ?? index} totals={totals} row={row} />
                ))}
                <TotalCells totals={summary.total} row={row} />
              </tr>
            ))}
          </tfoot>
        </table>
      </div>
    </div>
  )
}

/** The inflow and count headings under each bank. */
function SubHeadings() {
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
function BankMonthCells({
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
