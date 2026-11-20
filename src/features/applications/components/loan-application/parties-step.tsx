"use client"

import { Plus, Trash2 } from "lucide-react"
import { useFieldArray, useFormContext } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { FormCard } from "@/components/shared/form-card"
import { ListMessage } from "./form-fields"
import { PersonFields } from "./person-fields"
import { emptyPerson, GUARANTOR_RANGE, type LoanApplicationFormValues } from "./schema"

/** An owned item after guarantor `removed` is taken off: one that named them must be re-assigned. */
function withGuarantorRemoved<Item extends { guarantor: number | null }>(item: Item, removed: number): Item {
  if (item.guarantor === null || item.guarantor < removed) return item
  if (item.guarantor === removed) return { ...item, guarantor: null }
  return { ...item, guarantor: item.guarantor - 1 }
}

const GRID = "grid content-start items-start gap-x-5 gap-y-5 sm:grid-cols-2"

/** Step 4: two to four guarantors. */
export function PartiesStep() {
  const { control, getValues, setValue } = useFormContext<LoanApplicationFormValues>()
  const guarantors = useFieldArray({ control, name: "guarantors" })

  /** Removes a guarantor, and points collateral and documents that named a later one at its new position. */
  const removeGuarantor = (index: number) => {
    guarantors.remove(index)
    setValue(
      "collaterals",
      getValues("collaterals").map((item) => withGuarantorRemoved(item, index)),
    )
    setValue(
      "documents",
      getValues("documents").map((item) => withGuarantorRemoved(item, index)),
    )
  }
  const canAdd = guarantors.fields.length < GUARANTOR_RANGE.max
  const canRemove = guarantors.fields.length > GUARANTOR_RANGE.min

  return (
    <>
      {guarantors.fields.map((field, index) => (
        <FormCard
          key={field.id}
          title={`Guarantor ${index + 1}`}
          description="Stands behind the loan if the applicant can't repay."
          bodyClassName={GRID}
          action={
            canRemove && (
              <Button type="button" variant="ghost" size="sm" onClick={() => removeGuarantor(index)}>
                <Trash2 aria-hidden /> Remove
              </Button>
            )
          }
        >
          <PersonFields path={`guarantors.${index}`} />
        </FormCard>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        {canAdd && (
          <Button type="button" variant="outline" onClick={() => guarantors.append(emptyPerson())}>
            <Plus aria-hidden /> Add a guarantor
          </Button>
        )}
        <span className="text-sm text-muted-foreground">
          {GUARANTOR_RANGE.min}–{GUARANTOR_RANGE.max} guarantors.
        </span>
        <ListMessage name="guarantors" />
      </div>
    </>
  )
}
