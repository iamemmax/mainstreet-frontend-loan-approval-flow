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
import { isRealEstate } from "../../utils/coordinates"
import { collateralCover } from "../../utils/collateral-cover"
import { CollateralCoverMeter } from "./collateral-cover-meter"
import { CollateralLocation } from "./collateral-location"
import { StoredFilesField } from "./stored-files-field"

const GRID = "grid content-start items-start gap-x-5 gap-y-5 sm:grid-cols-2"

const TYPE_OPTIONS = COLLATERAL_TYPES.map((type) => ({ value: type, label: COLLATERAL_TYPE_LABELS[type] }))

/** Step 4: what's pledged against the loan. One item is enough if it covers the loan; otherwise add more until they do. */
export function CollateralStep() {
  const { control } = useFormContext<LoanApplicationFormValues>()
  const collaterals = useFieldArray({ control, name: "collaterals" })
  const values = useWatch({ control, name: "collaterals" })
  const amount = useWatch({ control, name: "loan.amount" })
  const isCovered = collateralCover(values ?? [], amount ?? "").isCovered

  return (
    <>
      {collaterals.fields.length === 0 && (
        <FormCard title="Collateral" description="Assets pledged against the loan.">
          <EmptyState
            size="sm"
            icon={<ShieldCheck aria-hidden />}
            title="No collateral yet"
            description="Add an item whose value covers the loan, or several that do together."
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
          <RealEstateLocation index={index} />
          <CollateralDocuments index={index} />
        </FormCard>
      ))}
      <CollateralCoverMeter />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant={isCovered || collaterals.fields.length === 0 ? "outline" : "default"}
          onClick={() => collaterals.append(emptyCollateral())}
        >
          <Plus aria-hidden /> {collaterals.fields.length === 0 ? "Add collateral" : "Add another collateral"}
        </Button>
        <ListMessage name="collaterals" />
      </div>
    </>
  )
}

/** The property's address and map location, shown only while the collateral is real estate. */
function RealEstateLocation({ index }: { index: number }) {
  const { control } = useFormContext<LoanApplicationFormValues>()
  const type = useWatch({ control, name: `collaterals.${index}.collateral_type` })
  if (!isRealEstate(type ?? "")) return null
  return <CollateralLocation index={index} />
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
