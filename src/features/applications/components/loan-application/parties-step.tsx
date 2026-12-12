"use client"

import { Plus, Trash2, Users } from "lucide-react"
import { useFieldArray, useFormContext } from "react-hook-form"
import { EmptyState } from "@/components/shared/empty-state"
import { FormCard } from "@/components/shared/form-card"
import { Button } from "@/components/ui/button"
import { ListMessage } from "./form-fields"
import { unlinkGuarantor } from "./guarantor-list"
import { PersonFields } from "./person-fields"
import { emptyGuarantor, GUARANTOR_RANGE, type LoanApplicationFormValues } from "./schema"

const GRID = "grid content-start items-start gap-x-5 gap-y-5 sm:grid-cols-2"

/** Step 4: guarantors are optional, up to four. Each one added needs their full details. */
export function PartiesStep() {
  const form = useFormContext<LoanApplicationFormValues>()
  const guarantors = useFieldArray({ control: form.control, name: "guarantors" })

  /** Removes a guarantor, then points what they owned, and what later guarantors owned, at the right place. */
  const removeGuarantor = (index: number) => {
    guarantors.remove(index)
    unlinkGuarantor(form, index)
  }
  const addGuarantor = () => guarantors.append(emptyGuarantor())
  const count = guarantors.fields.length
  const canAdd = count < GUARANTOR_RANGE.max

  if (count === 0) {
    return (
      <FormCard title="Guarantors" description="Optional. Add up to four people who stand behind the loan.">
        <EmptyState
          size="sm"
          icon={<Users aria-hidden />}
          title="No guarantors"
          description="You can send this application without any. With a guarantor, add one of their collateral too."
          action={
            <Button type="button" variant="outline" onClick={addGuarantor}>
              <Plus aria-hidden /> Add a guarantor
            </Button>
          }
        />
      </FormCard>
    )
  }

  return (
    <>
      {guarantors.fields.map((field, index) => (
        <FormCard
          key={field.id}
          title={`Guarantor ${index + 1}`}
          description="Stands behind the loan if the applicant can't repay."
          bodyClassName={GRID}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-destructive hover:text-destructive"
              onClick={() => removeGuarantor(index)}
            >
              <Trash2 aria-hidden /> Remove guarantor
            </Button>
          }
        >
          <PersonFields path={`guarantors.${index}`} />
        </FormCard>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        {canAdd && (
          <Button type="button" variant="outline" onClick={addGuarantor}>
            <Plus aria-hidden /> Add a guarantor
          </Button>
        )}
        <span className="text-sm text-muted-foreground">
          Optional, up to {GUARANTOR_RANGE.max}. With guarantors, add one of their collateral too.
        </span>
        <ListMessage name="guarantors" />
      </div>
    </>
  )
}
