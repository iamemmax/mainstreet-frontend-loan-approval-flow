"use client"

import type { ComponentProps, ReactNode } from "react"
import { useFormContext } from "react-hook-form"
import { NumberInput } from "@/components/shared/number-input"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { LoanApplicationField, LoanApplicationFormValues } from "./schema"

/** How a text field treats what's typed. */
type TextKind =
  /** Anything. */
  | "text"
  /** Digits only, grouped with thousands separators. For amounts and counts. */
  | "amount"
  /** Digits only, never grouped. For BVN, NIN, account and phone numbers. */
  | "digits"

export interface TextFieldProps extends Omit<ComponentProps<typeof Input>, "name"> {
  name: LoanApplicationField
  label: string
  kind?: TextKind
  /** Take the full row of the two-column grid. */
  span?: boolean
  /** A line under the input, e.g. the allowed range or the masked number on record. Hidden while it shows an error. */
  hint?: { text: string; invalid?: boolean }
}

/** A labelled input bound to the loan application form. */
export function TextField({ name, label, kind = "text", span, hint, ...input }: TextFieldProps) {
  const { control } = useFormContext<LoanApplicationFormValues>()
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const value = typeof field.value === "string" ? field.value : ""
        // Red while the field has an error, or while its value is outside the hint's range.
        const invalid = Boolean(fieldState.error) || Boolean(hint?.invalid)
        return (
          <FormItem className={cn(span && "sm:col-span-2")}>
            <FormLabel>{label}</FormLabel>
            <FormControl>
              {kind === "amount" ? (
                <NumberInput
                  {...input}
                  ref={field.ref}
                  name={field.name}
                  onBlur={field.onBlur}
                  value={value}
                  onValueChange={field.onChange}
                  aria-invalid={invalid}
                />
              ) : (
                <Input
                  {...input}
                  {...field}
                  value={value}
                  aria-invalid={invalid}
                  inputMode={kind === "digits" ? "numeric" : input.inputMode}
                  className={cn(kind === "digits" && "tabular", input.className)}
                  onChange={(event) =>
                    field.onChange(kind === "digits" ? event.target.value.replace(/\D/g, "") : event.target.value)
                  }
                />
              )}
            </FormControl>
            {hint && !fieldState.error && (
              <FormDescription className={cn(hint.invalid && "text-destructive")}>{hint.text}</FormDescription>
            )}
            <FormMessage />
          </FormItem>
        )
      }}
    />
  )
}

/** A labelled multi-line input bound to the form. */
export function TextareaField({
  name,
  label,
  placeholder,
  span = true,
}: {
  name: LoanApplicationField
  label: string
  placeholder?: string
  span?: boolean
}) {
  const { control } = useFormContext<LoanApplicationFormValues>()
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn(span && "sm:col-span-2")}>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Textarea
              rows={3}
              placeholder={placeholder}
              {...field}
              value={typeof field.value === "string" ? field.value : ""}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export interface SelectOption {
  value: string
  label: string
}

/** A labelled dropdown bound to the form. */
export function SelectField({
  name,
  label,
  options,
  placeholder = "Choose…",
  disabled,
  span,
  description,
  onChange,
}: {
  name: LoanApplicationField
  label: string
  options: SelectOption[]
  placeholder?: string
  disabled?: boolean
  span?: boolean
  description?: ReactNode
  /** Runs after the value is set, e.g. to clear a field that depends on this one. */
  onChange?: (value: string) => void
}) {
  const { control } = useFormContext<LoanApplicationFormValues>()
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn(span && "sm:col-span-2")}>
          <FormLabel>{label}</FormLabel>
          <Select
            value={typeof field.value === "string" ? field.value : ""}
            onValueChange={(value) => {
              field.onChange(value)
              onChange?.(value)
            }}
            disabled={disabled}
          >
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

/** The message a whole list carries, e.g. "Add at least 2 guarantors". Shown under the list. */
export function ListMessage({ name }: { name: "guarantors" | "collaterals" | "documents" | "statements" }) {
  const {
    formState: { errors },
  } = useFormContext<LoanApplicationFormValues>()
  const listError = errors[name] as { message?: string; root?: { message?: string } } | undefined
  const message = listError?.message ?? listError?.root?.message
  if (!message) return null
  return <p className="text-sm text-destructive">{message}</p>
}
