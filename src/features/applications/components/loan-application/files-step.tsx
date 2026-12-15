"use client"

import { Plus, Trash2 } from "lucide-react"
import { useFieldArray, useFormContext, useWatch } from "react-hook-form"
import { FormCard } from "@/components/shared/form-card"
import { Button } from "@/components/ui/button"
import { FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { DOCUMENT_TYPES } from "../../utils/document-types"
import { ListMessage, SelectField, TextField } from "./form-fields"
import { OwnerField } from "./owner-field"
import { emptyDocument, type LoanApplicationFormValues } from "./schema"
import { StoredFilesField } from "./stored-files-field"

const GRID = "grid content-start items-start gap-x-5 gap-y-5 sm:grid-cols-2"

const TYPE_OPTIONS = DOCUMENT_TYPES.map((type) => ({ value: type, label: type }))

/**
 * Step 5: the statements of account (PDF only), then supporting documents, each with its type, owner and one PDF or
 * image. Both are optional. The add button sits last so new documents appear at the bottom, next to it.
 */
export function FilesStep() {
  const { control } = useFormContext<LoanApplicationFormValues>()
  const documents = useFieldArray({ control, name: "documents" })

  return (
    <>
      <Statements />
      {documents.fields.map((field, index) => (
        <FormCard
          key={field.id}
          title={`Document ${index + 1}`}
          description="What it is, whose it is, and the file: PDF, JPG or PNG."
          bodyClassName={GRID}
          action={
            <Button type="button" variant="ghost" size="sm" onClick={() => documents.remove(index)}>
              <Trash2 aria-hidden /> Remove
            </Button>
          }
        >
          <SelectField
            name={`documents.${index}.document_type`}
            label="Type of document"
            options={TYPE_OPTIONS}
            placeholder="Choose the type"
          />
          <OwnerField path={`documents.${index}`} />
          <DocumentNote index={index} />
          <DocumentFile index={index} />
        </FormCard>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" onClick={() => documents.append(emptyDocument())}>
          <Plus aria-hidden /> Add a document
        </Button>
        <span className="text-sm text-muted-foreground">
          ID cards, utility bills, payslips, CAC papers. PDF, JPG or PNG.
        </span>
        <ListMessage name="documents" />
      </div>
    </>
  )
}

/** A note on the document; for "Other" it's required and says what the document is. */
function DocumentNote({ index }: { index: number }) {
  const { control } = useFormContext<LoanApplicationFormValues>()
  const type = useWatch({ control, name: `documents.${index}.document_type` })
  const isOther = type === "Other"
  return (
    <TextField
      name={`documents.${index}.description`}
      label={isOther ? "What is it?" : "Note (optional)"}
      placeholder={isOther ? "e.g. Shop lease agreement" : "e.g. March 2026, NEPA bill"}
      span
    />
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
    <FormCard
      title="Statements of account"
      description="Optional. The applicant's recent bank statements, as PDFs from the bank."
    >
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
