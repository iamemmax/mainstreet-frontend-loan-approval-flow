"use client"

import { useContext } from "react"
import { Landmark, Plus } from "lucide-react"
import { useFieldArray, useFormContext, useWatch } from "react-hook-form"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { useLoanStatements } from "@/features/api/loans/loan-statements"
import type { BankTurnoverVersion } from "@/features/api/types/loans/appraisal-analysis.types"
import { formatDateTime } from "@/lib/format/date"
import { cn } from "@/lib/utils"
import { monthLabel, turnoverSummary, type TurnoverTotals } from "../../../../utils/credit-analysis"
import { flagsByAccount, type AccountFlag } from "../../../../utils/statement-warnings"
import { EditableContext } from "./fields"
import type { AppraisalFormValues, TurnoverAccountRow } from "./schema"
import { SHEET_HEAD, SHEET_TOTAL } from "./sheet-section"
import { TurnoverFlagNote } from "./turnover-flag-note"
import {
  AccountFlagBadge,
  AccountHeading,
  BankMonthCells,
  COLUMN_TONE,
  count,
  money,
  SubHeadings,
} from "./turnover-cells"

/** The total and average rows' cells for one set of totals: inflow, then count. */
function TotalCells({ totals, row, tone = "" }: { totals: TurnoverTotals; row: "total" | "average"; tone?: string }) {
  const inflow = row === "total" ? totals.inflow : totals.averageInflow
  const credits = row === "total" ? totals.count : totals.averageCount
  return (
    <>
      <td className={cn("px-2 py-2 tabular-nums", tone)}>{money(inflow)}</td>
      <td className={cn("border-r px-2 py-2 tabular-nums", tone)}>{count(credits)}</td>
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

/** A new account typed in by hand, with a blank for each of the six months. */
function emptyAccount(months: string[]): TurnoverAccountRow {
  return {
    bank_name: "",
    account_number: "",
    months: months.map((month) => ({ month, inflow: "", transaction_count: "" })),
  }
}

/**
 * Business credits into each of the applicant's bank accounts over the six months before they applied, every month
 * consolidated; the consolidated average is the appraisal's average monthly turnover. The accounts and their figures
 * come from the analysed statements, where the analyst only fills in a month a statement didn't cover. Without
 * statements, or for an account they missed, the analyst adds the account and types its six months.
 */
export function BankTurnover({
  loanId,
  months,
  active,
  fromStatements,
}: {
  loanId: string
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
  const isEditable = useContext(EditableContext)
  // The statements' warnings flag their accounts' columns; the table still works while they load or if they fail.
  const { data: statements } = useLoanStatements(loanId)
  const flags = flagsByAccount(statements?.statements ?? [])
  const flagOf = (index: number): AccountFlag | undefined => flags.get(values[index]?.account_number ?? "")
  const toneOf = (index: number): string => COLUMN_TONE[flagOf(index)?.flag ?? "clear"]
  const addAccount = isEditable && (
    <Button type="button" variant="outline" size="sm" onClick={() => banks.append(emptyAccount(months))}>
      <Plus aria-hidden /> Add an account
    </Button>
  )

  if (banks.fields.length === 0) {
    return (
      <div className="space-y-3">
        <EmptyState
          icon={<Landmark aria-hidden />}
          title="No bank turnover yet"
          description={
            isEditable
              ? "It's built from the applicant's statements once they've been read, or add each account and enter its six months yourself."
              : "It's built from the applicant's statements once they've been read. The relationship officer adds the statements."
          }
        />
        {addAccount}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {active && <p className="text-xs text-muted-foreground">{versionLine(active)}</p>}
      <TurnoverFlagNote accountFlags={banks.fields.map((_, index) => flagOf(index))} />
      <div className="overflow-x-auto rounded-xl border border-border/80">
        <table className="w-full min-w-[44rem] text-sm">
          <thead className={SHEET_HEAD}>
            <tr>
              <th scope="col" rowSpan={2} className="border-r px-3 py-2 text-left font-medium">
                Month
              </th>
              {banks.fields.map((field, index) => (
                <th
                  key={field.id}
                  scope="colgroup"
                  colSpan={2}
                  className={cn("border-r px-2 pt-2 pb-1 text-left align-top", toneOf(index))}
                >
                  <AccountHeading
                    index={index}
                    isFromStatements={fromStatements?.accounts[index] !== undefined}
                    isEditable={isEditable}
                    onRemove={() => banks.remove(index)}
                  />
                  <AccountFlagBadge accountFlag={flagOf(index)} />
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
              {banks.fields.map((field, index) => (
                <SubHeadings key={field.id} tone={toneOf(index)} />
              ))}
              <SubHeadings />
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
                      tone={toneOf(bankIndex)}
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
                  <TotalCells key={banks.fields[index]?.id ?? index} totals={totals} row={row} tone={toneOf(index)} />
                ))}
                <TotalCells totals={summary.total} row={row} />
              </tr>
            ))}
          </tfoot>
        </table>
      </div>
      {addAccount}
    </div>
  )
}
