"use client"

import { Plus, Trash2 } from "lucide-react"
import { useFieldArray, useFormContext, useWatch } from "react-hook-form"
import { FormCard } from "@/components/shared/form-card"
import { Button } from "@/components/ui/button"
import { FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { ListMessage, TextField } from "./form-fields"
import { OwnerField } from "./owner-field"
import { emptyDocument, type LoanApplicationFormValues } from "./schema"
import { StoredFilesField } from "./stored-files-field"

const GRID = "grid content-start items-start gap-x-5 gap-y-5 sm:grid-cols-2"

/** Step 6: supporting documents, each described and owned, then statements of account. Both are optional. */
export function FilesStep() {
  const { control } = useFormContext<LoanApplicationFormValues>()
  const documents = useFieldArray({ control, name: "documents" })

  return (
    <>
      {documents.fields.map((field, index) => (
        <FormCard
          key={field.id}
          title={`Document ${index + 1}`}
          description="What it is and whose it is."
          bodyClassName={GRID}
          action={
            <Button type="button" variant="ghost" size="sm" onClick={() => documents.remove(index)}>
              <Trash2 aria-hidden /> Remove
            </Button>
          }
        >
          <TextField name={`documents.${index}.description`} label="Description" placeholder="e.g. Utility bill" />
          <OwnerField path={`documents.${index}`} />
          <DocumentFile index={index} />
        </FormCard>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" onClick={() => documents.append(emptyDocument())}>
          <Plus aria-hidden /> Add a document
        </Button>
        <span className="text-sm text-muted-foreground">ID cards, utility bills, payslips, CAC papers.</span>
        <ListMessage name="documents" />
      </div>
      <Statements />
    </>
  )
}

/** A document's one file. */
function DocumentFile({ index }: { index: number }) {
  const { control, setValue } = useFormContext<LoanApplicationFormValues>()
  const path = `documents.${index}.file` as const
  const options = { shouldDirty: true, shouldValidate: true }
  return (
    <FormField
      control={control}
      name={path}
      render={({ field }) => (
        <FormItem className="sm:col-span-2">
          <FormLabel>File</FormLabel>
          <StoredFilesField
            purpose="DOCUMENT"
            single
            files={field.value ? [field.value] : []}
            label="Drop the file here, or click to choose"
            onAdd={(file) => setValue(path, file, options)}
            onRemove={() => setValue(path, null, options)}
          />
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

/** Statements of account, sent to storage as they're picked. */
function Statements() {
  const { control, getValues, setValue } = useFormContext<LoanApplicationFormValues>()
  const files = useWatch({ control, name: "statements" })
  const options = { shouldDirty: true }
  return (
    <FormCard title="Statements of account" description="Optional. The applicant's recent bank statements.">
      <StoredFilesField
        purpose="STATEMENT"
        files={files}
        label="Drop statements here, or click to choose"
        // Read the latest list: uploads can finish one after another.
        onAdd={(file) => setValue("statements", [...getValues("statements"), file], options)}
        onRemove={(at) =>
          setValue(
            "statements",
            getValues("statements").filter((_, position) => position !== at),
            options,
          )
        }
      />
    </FormCard>
  )
}
