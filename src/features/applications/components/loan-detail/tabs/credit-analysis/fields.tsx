"use client"

import { createContext, useContext } from "react"
import { Controller, useFormContext, type FieldPath } from "react-hook-form"
import { NumberInput } from "@/components/shared/number-input"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatDate } from "@/lib/format/date"
import { groupDigits } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import type { AppraisalFormValues } from "./schema"

/** Whether the appraisal can be changed here: the credit analyst, while the application is with them. */
export const EditableContext = createContext(false)

type AnalysisField = FieldPath<AppraisalFormValues>

/** How a field takes and shows its value. */
type FieldKind =
  /** Anything. */
  | "text"
  /** Whole naira or a count, grouped as you type. */
  | "amount"
  /** Digits never grouped: account numbers, years. */
  | "digits"
  /** A decimal such as a rate or a margin. */
  | "decimal"
  | "date"

/** How a read-only value shows: amounts grouped, dates written out, blanks as a dash. */
function readOnlyText(value: string, kind: FieldKind): string {
  if (!value) return "—"
  if (kind === "amount") return groupDigits(value)
  if (kind === "date") return formatDate(value, "d MMM yyyy")
  return value
}

/** Drops anything a numeric field can't hold, so the form only ever stores what the kind allows. */
function cleaned(value: string, kind: FieldKind): string {
  if (kind === "digits") return value.replace(/\D/g, "")
  if (kind === "decimal") return value.replace(/[^\d.]/g, "")
  return value
}

/**
 * One input bound to the appraisal. Labelled by `label`, shown or not; read-only viewers see the value as text instead of
 * a disabled input.
 */
export function AnalysisInput({
  name,
  label,
  kind = "text",
  placeholder,
  className,
  suffix,
}: {
  name: AnalysisField
  label: string
  kind?: FieldKind
  placeholder?: string
  className?: string
  /** A unit after the value, e.g. "%". */
  suffix?: string
}) {
  const isEditable = useContext(EditableContext)
  const { control } = useFormContext<AppraisalFormValues>()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const value = typeof field.value === "string" ? field.value : ""
        if (!isEditable) {
          return (
            <span className={cn("block min-h-8 py-1.5 text-sm", !value && "text-muted-foreground", className)}>
              {readOnlyText(value, kind)}
              {value && suffix}
            </span>
          )
        }
        const error = fieldState.error?.message
        const shared = {
          "aria-label": label,
          "aria-invalid": error ? true : undefined,
          placeholder,
          className: cn("h-8 text-sm", className),
        }
        return (
          <>
            {kind === "amount" ? (
              <NumberInput
                {...shared}
                value={value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
              />
            ) : (
              <Input
                {...shared}
                ref={field.ref}
                name={field.name}
                onBlur={field.onBlur}
                type={kind === "date" ? "date" : "text"}
                inputMode={kind === "digits" || kind === "decimal" ? "decimal" : undefined}
                value={value}
                onChange={(event) => field.onChange(cleaned(event.target.value, kind))}
              />
            )}
            {error && <p className="mt-1 text-[11px] text-destructive">{error}</p>}
          </>
        )
      }}
    />
  )
}

/** A pick-one field bound to the appraisal; read-only viewers see the chosen label. */
export function AnalysisSelect({
  name,
  label,
  options,
  className,
}: {
  name: AnalysisField
  label: string
  options: { value: string; label: string }[]
  className?: string
}) {
  const isEditable = useContext(EditableContext)
  const { control } = useFormContext<AppraisalFormValues>()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => {
        const value = typeof field.value === "string" ? field.value : ""
        if (!isEditable) {
          const chosen = options.find((option) => option.value === value)
          return <span className={cn("block py-1.5 text-sm", className)}>{chosen?.label ?? "—"}</span>
        }
        return (
          <Select value={value} onValueChange={field.onChange}>
            <SelectTrigger aria-label={label} size="sm" className={cn("w-full text-sm", className)}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      }}
    />
  )
}

/** A small label over a field or value, for grids of fields. */
export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <span className="mb-1 block text-xs text-muted-foreground">{children}</span>
}
