"use client"

import { addDays, format } from "date-fns"
import { PenLine, Plus, RotateCcw } from "lucide-react"
import { useFieldArray, useFormContext, useWatch } from "react-hook-form"
import { Button } from "@/components/ui/button"
import type { OfferInstalment, OfferLetter } from "../../types/offer-letter"
import {
  amountOf,
  dateOf,
  editedSchedule,
  INSTALMENT_DAYS,
  instalmentsFrom,
  money,
  totalsOf,
  workedOutSchedule,
} from "../../utils/letter-figures"
import { FieldCard } from "./letter-fields"
import { InstalmentCard, ScheduleTotals, WorkedOutTable } from "./schedule-parts"

/** The instalment after the last: 30 days on, with the same interest; blank when there's none to follow. */
function nextInstalment(last: OfferInstalment | undefined): OfferInstalment {
  const lastDue = last ? dateOf(last.dueDate) : null
  return {
    dueDate: lastDue ? format(addDays(lastDue, INSTALMENT_DAYS), "yyyy-MM-dd") : "",
    principal: "",
    interest: last?.interest ?? "",
  }
}

/** An instalment's total as it will print, or null until its date and figures are in. */
function instalmentTotal(instalment: OfferInstalment | undefined): string | null {
  if (!instalment) return null
  const [row] = editedSchedule([instalment])
  return row ? money(row.total) : null
}

/**
 * The term loan's repayment schedule. It's worked out from the facility until the credit admin chooses to edit it,
 * then each instalment's date, principal and interest can be changed, added or removed, for when the terms are
 * updated. Going back to the worked-out schedule drops the edits.
 */
export function ScheduleEditor() {
  const { control } = useFormContext<OfferLetter>()
  const instalments = useFieldArray({ control, name: "instalments" })
  const [amount, tenor, tenorUnit, interestRate, firstDueDate, edited] = useWatch({
    control,
    name: ["amount", "tenor", "tenorUnit", "interestRate", "firstDueDate", "instalments"],
  })
  const amountKobo = amountOf({ amount })

  if (instalments.fields.length === 0) {
    const rows = workedOutSchedule({ amount, tenor, tenorUnit, interestRate, firstDueDate })
    return (
      <FieldCard title="Worked out from the facility">
        {rows.length > 0 ? (
          <WorkedOutTable rows={rows} />
        ) : (
          <p className="text-sm text-muted-foreground">
            Set the tenor in months and the first due date under Facility to work out the schedule, or write it out
            here.
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => instalments.replace(rows.length > 0 ? instalmentsFrom(rows) : [nextInstalment(undefined)])}
        >
          <PenLine aria-hidden /> Edit the schedule
        </Button>
      </FieldCard>
    )
  }

  const rows = editedSchedule(edited ?? [])
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.04] p-3.5 text-[13px]">
        <p className="min-w-0 flex-1">
          Edited by hand. Changing the amount, tenor or rate under Facility no longer updates it.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => instalments.replace([])}>
          <RotateCcw aria-hidden /> Use the worked-out schedule
        </Button>
      </div>
      {instalments.fields.map((field, index) => (
        <InstalmentCard
          key={field.id}
          index={index}
          total={instalmentTotal(edited?.[index])}
          onRemove={() => instalments.remove(index)}
        />
      ))}
      <Button
        type="button"
        variant="outline"
        className="w-full border-dashed"
        onClick={() => instalments.append(nextInstalment(edited?.at(-1)))}
      >
        <Plus aria-hidden /> Add an instalment
      </Button>
      <ScheduleTotals totals={totalsOf(rows)} amount={amountKobo} />
    </div>
  )
}
