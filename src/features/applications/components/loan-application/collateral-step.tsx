"use client"

import { Plus, ShieldCheck, Trash2 } from "lucide-react"
import { useFieldArray, useFormContext, useWatch } from "react-hook-form"
import { EmptyState } from "@/components/shared/empty-state"
import { FormCard } from "@/components/shared/form-card"
import { Button } from "@/components/ui/button"
import { COLLATERAL_TYPE_LABELS, COLLATERAL_TYPES } from "@/features/api/schemas/loans/loans.schema"
import type { StoredFile } from "@/features/api/types/uploads/uploads.types"
import { ListMessage, SelectField, TextareaField, TextField } from "./form-fields"
import { OwnerField } from "./owner-field"
import { emptyCollateral, type LoanApplicationFormValues } from "./schema"
import { StoredFilesField } from "./stored-files-field"

const GRID = "grid content-start items-start gap-x-5 gap-y-5 sm:grid-cols-2"

const TYPE_OPTIONS = COLLATERAL_TYPES.map((type) => ({ value: type, label: COLLATERAL_TYPE_LABELS[type] }))

/** Step 5: what's pledged against the loan. At least one item from the borrower and one from a guarantor. */
export function CollateralStep() {
  const { control } = useFormContext<LoanApplicationFormValues>()
  const collaterals = useFieldArray({ control, name: "collaterals" })

  return (
    <>
      {collaterals.fields.length === 0 && (
        <FormCard title="Collateral" description="Assets pledged against the loan.">
          <EmptyState
            size="sm"
            icon={<ShieldCheck aria-hidden />}
            title="No collateral yet"
            description="Add at least one item from the borrower and one from a guarantor."
          />
        </FormCard>
      )}
      {collaterals.fields.map((field, index) => (
        <FormCard
          key={field.id}
          title={`Collateral ${index + 1}`}
          description="What it is, who owns it and what it's worth."
          bodyClassName={GRID}
          action={
            <Button type="button" variant="ghost" size="sm" onClick={() => collaterals.remove(index)}>
              <Trash2 aria-hidden /> Remove
            </Button>
          }
        >
          <OwnerField path={`collaterals.${index}`} />
          <SelectField name={`collaterals.${index}.collateral_type`} label="Type" options={TYPE_OPTIONS} />
          <TextField name={`collaterals.${index}.name`} label="Name" placeholder="e.g. Toyota Camry 2018" span />
          <TextField name={`collaterals.${index}.estimated_value`} label="Estimated value (₦)" kind="amount" />
          <TextField
            name={`collaterals.${index}.minimum_estimated_value`}
            label="Minimum value (₦)"
            kind="amount"
            hint={{ text: "Optional, e.g. the forced-sale value" }}
          />
          <TextareaField
            name={`collaterals.${index}.description`}
            label="Description"
            placeholder="Condition, location, papers"
          />
          <CollateralDocuments index={index} />
        </FormCard>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" onClick={() => collaterals.append(emptyCollateral())}>
          <Plus aria-hidden /> Add collateral
        </Button>
        <ListMessage name="collaterals" />
      </div>
    </>
  )
}

/** A collateral's photos and papers, sent to storage as they're picked. */
function CollateralDocuments({ index }: { index: number }) {
  const { control, getValues, setValue } = useFormContext<LoanApplicationFormValues>()
  const path = `collaterals.${index}.documents` as const
  const files = useWatch({ control, name: path })
  const options = { shouldDirty: true }
  return (
    <div className="space-y-2 sm:col-span-2">
      <div className="text-sm font-medium">Documents</div>
      <StoredFilesField
        purpose="COLLATERAL_DOCUMENT"
        files={files}
        label="Drop photos or papers here, or click to choose"
        // Read the latest list: uploads can finish one after another.
        onAdd={(file: StoredFile) => setValue(path, [...getValues(path), file], options)}
        onRemove={(at) =>
          setValue(
            path,
            getValues(path).filter((_, position) => position !== at),
            options,
          )
        }
      />
    </div>
  )
}
