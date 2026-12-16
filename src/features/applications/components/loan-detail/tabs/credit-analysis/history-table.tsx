"use client"

import { Plus, Trash2 } from "lucide-react"
import { useContext } from "react"
import { useFieldArray, useFormContext, useWatch } from "react-hook-form"
import { MoneyText } from "@/components/shared/money-text"
import { Button } from "@/components/ui/button"
import {
  FACILITY_STATUS_LABELS,
  FACILITY_STATUSES,
  LOAN_CLASSIFICATION_LABELS,
  LOAN_CLASSIFICATIONS,
} from "@/features/api/schemas/loans/appraisal-analysis.schema"
import { nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { borrowingTotals } from "../../../../utils/credit-analysis"
import { AnalysisInput, AnalysisSelect, EditableContext } from "./fields"
import { emptyBorrowingRow } from "./form-values"
import type { AppraisalFormValues } from "./schema"
import { SHEET_HEAD, SHEET_TOTAL } from "./sheet-section"

const CLASSIFICATION_OPTIONS = LOAN_CLASSIFICATIONS.map((value) => ({
  value,
  label: LOAN_CLASSIFICATION_LABELS[value],
}))
/** Open or closed, for Mainstreet's loans and other lenders' alike. */
const STATUS_OPTIONS = FACILITY_STATUSES.map((value) => ({ value, label: FACILITY_STATUS_LABELS[value] }))

/** Mainstreet's own loans, or other lenders'. */
type HistoryKind = "internal" | "external"

/** The form list each table edits. */
const LIST_NAME = { internal: "internal_borrowings", external: "external_borrowings" } as const

/** What the footer's totals cover, as the API counts them. */
const TOTALS_LABEL: Record<HistoryKind, string> = {
  internal: "Open loans",
  external: "Rental while a balance is owed · every balance",
}

/** A column, the width it needs, and which tables have it. */
interface Column {
  label: string
  width: string
  only?: HistoryKind
}

/** The columns, in order; the remove button follows while editing. Only other lenders' loans name an institution. */
const COLUMNS: Column[] = [
  { label: "Institution", width: "min-w-44", only: "external" },
  { label: "Start", width: "w-40" },
  { label: "End", width: "w-40" },
  { label: "Amount (₦)", width: "min-w-32" },
  { label: "Rental (₦)", width: "min-w-28" },
  { label: "Tenor", width: "w-24 min-w-24" },
  { label: "Outstanding (₦)", width: "min-w-32" },
  { label: "Class", width: "w-36" },
  { label: "Status", width: "w-28" },
]

/** The columns one table shows. */
function columnsOf(kind: HistoryKind): Column[] {
  return COLUMNS.filter((column) => column.only === undefined || column.only === kind)
}

/**
 * One credit history table, Mainstreet's or other lenders', a row per loan. The footer adds up the monthly rental and
 * what's still owed. Other lenders' loans feed the appraisal; Mainstreet's are shown, never calculated with.
 */
export function HistoryTable({ kind }: { kind: HistoryKind }) {
  const isEditable = useContext(EditableContext)
  const { control } = useFormContext<AppraisalFormValues>()
  const name = LIST_NAME[kind]
  const rows = useFieldArray({ control, name })
  const values = useWatch({ control, name })
  const totals = borrowingTotals(values ?? [], kind)
  const columns = columnsOf(kind)
  // The footer's label runs up to the rental column; rental, tenor and outstanding follow it.
  const labelSpan = columns.findIndex((column) => column.label.startsWith("Rental"))
  const restSpan = columns.length - labelSpan - 3 + (isEditable ? 1 : 0)

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-border/80">
        <table className="w-full min-w-[72rem] text-sm">
          <thead className={`${SHEET_HEAD} text-left`}>
            <tr>
              {columns.map((column) => (
                <th key={column.label} scope="col" className={cn("px-2 py-2 font-medium first:pl-3", column.width)}>
                  {column.label}
                </th>
              ))}
              {isEditable && <th scope="col" className="w-10" aria-label="Remove" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {rows.fields.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-3 py-4 text-muted-foreground">
                  NIL. No loans recorded.
                </td>
              </tr>
            )}
            {rows.fields.map((field, index) => {
              const path = `${name}.${index}` as const
              return (
                <tr key={field.id} className="align-top">
                  {kind === "external" && (
                    <td className="py-1.5 pr-2 pl-3">
                      <AnalysisInput name={`${path}.institution`} label="Institution" />
                    </td>
                  )}
                  <td className="px-2 py-1.5 first:pl-3">
                    <AnalysisInput name={`${path}.start_date`} label="Start date" kind="date" />
                  </td>
                  <td className="px-2 py-1.5">
                    <AnalysisInput name={`${path}.end_date`} label="End date" kind="date" />
                  </td>
                  <td className="px-2 py-1.5">
                    <AnalysisInput name={`${path}.amount`} label="Amount" kind="amount" />
                  </td>
                  <td className="px-2 py-1.5">
                    <AnalysisInput name={`${path}.monthly_rental`} label="Monthly rental" kind="amount" />
                  </td>
                  <td className="w-24 min-w-24 px-2 py-1.5">
                    <AnalysisInput name={`${path}.tenor_months`} label="Tenor in months" kind="digits" suffix=" mo" />
                  </td>
                  <td className="px-2 py-1.5">
                    <AnalysisInput name={`${path}.outstanding_balance`} label="Outstanding" kind="amount" />
                  </td>
                  <td className="w-36 px-2 py-1.5">
                    <AnalysisSelect
                      name={`${path}.classification`}
                      label="Classification"
                      options={CLASSIFICATION_OPTIONS}
                    />
                  </td>
                  <td className="w-28 px-2 py-1.5">
                    <AnalysisSelect name={`${path}.status`} label="Status" options={STATUS_OPTIONS} />
                  </td>
                  {isEditable && (
                    <td className="py-1.5 pr-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground"
                        onClick={() => rows.remove(index)}
                        aria-label={`Remove row ${index + 1}`}
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
          {rows.fields.length > 0 && (
            <tfoot className={`${SHEET_TOTAL} text-sm`}>
              <tr>
                <td colSpan={labelSpan} className="px-3 py-2 text-xs text-muted-foreground">
                  {TOTALS_LABEL[kind]}
                </td>
                <td className="px-2 py-2">
                  <MoneyText value={nairaToKobo(totals.rental)} />
                </td>
                <td />
                <td className="px-2 py-2">
                  <MoneyText value={nairaToKobo(totals.outstanding)} />
                </td>
                <td colSpan={restSpan} />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {/* Only other lenders' loans are added here; Mainstreet's own history is kept to the rows already on it. */}
      {isEditable && kind === "external" && (
        <Button type="button" variant="outline" size="sm" onClick={() => rows.append(emptyBorrowingRow())}>
          <Plus aria-hidden /> Add a loan
        </Button>
      )}
    </div>
  )
}
