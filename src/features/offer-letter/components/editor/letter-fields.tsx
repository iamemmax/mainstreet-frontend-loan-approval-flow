"use client"

import type { ReactNode } from "react"
import { Controller, useFormContext, type FieldPath } from "react-hook-form"
import { NumberInput } from "@/components/shared/number-input"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { OfferLetter } from "../../types/offer-letter"

type LetterField = FieldPath<OfferLetter>

/** The look every editor input shares. */
export const FIELD_INPUT = "h-10 bg-card text-sm shadow-xs"

/** A label over a field, then its error, or its hint. */
export function FieldShell({
  name,
  label,
  hint,
  className,
  children,
}: {
  name: LetterField
  label: string
  hint?: string
  className?: string
  children: ReactNode
}) {
  const { getFieldState, formState } = useFormContext<OfferLetter>()
  const error = getFieldState(name, formState).error?.message
  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <Label htmlFor={name} className="text-[13px] font-medium text-foreground/90">
        {label}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
      {!error && hint && <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  )
}

/** Puts a short unit inside the input's edge: "₦" before an amount, "%" after a rate. */
function Adorned({ prefix, suffix, children }: { prefix?: string; suffix?: string; children: ReactNode }) {
  if (!prefix && !suffix) return children
  return (
    <div className={cn("relative", prefix && "[&_input]:pl-7", suffix && "[&_input]:pr-8")}>
      {prefix && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
          {prefix}
        </span>
      )}
      {children}
      {suffix && (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
          {suffix}
        </span>
      )}
    </div>
  )
}

/**
 * A one-line text field, or a date with `type="date"`. `inputMode="decimal"` suits an amount with kobo, which
 * NumberField (whole numbers only) can't hold.
 */
export function TextField({
  name,
  label,
  hint,
  type = "text",
  inputMode,
  prefix,
  suffix,
  className,
}: {
  name: LetterField
  label: string
  hint?: string
  type?: "text" | "date"
  inputMode?: "decimal"
  prefix?: string
  suffix?: string
  className?: string
}) {
  const { register } = useFormContext<OfferLetter>()
  return (
    <FieldShell name={name} label={label} hint={hint} className={className}>
      <Adorned prefix={prefix} suffix={suffix}>
        <Input
          id={name}
          type={type}
          inputMode={inputMode}
          className={cn(FIELD_INPUT, inputMode && "tabular-nums")}
          {...register(name)}
        />
      </Adorned>
    </FieldShell>
  )
}

/** Digits only, never grouped: a BVN, or the years on the anniversary mark. */
export function DigitsField({
  name,
  label,
  hint,
  className,
}: {
  name: LetterField
  label: string
  hint?: string
  className?: string
}) {
  const { register } = useFormContext<OfferLetter>()
  return (
    <FieldShell name={name} label={label} hint={hint} className={className}>
      <Input id={name} inputMode="numeric" className={cn(FIELD_INPUT, "tabular-nums")} {...register(name)} />
    </FieldShell>
  )
}

/** Several lines of text. */
export function AreaField({
  name,
  label,
  hint,
  rows = 4,
  className,
}: {
  name: LetterField
  label: string
  hint?: string
  rows?: number
  className?: string
}) {
  const { register } = useFormContext<OfferLetter>()
  return (
    <FieldShell name={name} label={label} hint={hint} className={className}>
      <Textarea id={name} rows={rows} className="bg-card text-sm leading-relaxed shadow-xs" {...register(name)} />
    </FieldShell>
  )
}

/** A whole number shown with thousands separators: an amount in naira, or a count. */
export function NumberField({
  name,
  label,
  hint,
  prefix,
  className,
}: {
  name: LetterField
  label: string
  hint?: string
  prefix?: string
  className?: string
}) {
  const { control } = useFormContext<OfferLetter>()
  return (
    <FieldShell name={name} label={label} hint={hint} className={className}>
      <Adorned prefix={prefix}>
        <Controller
          control={control}
          name={name}
          render={({ field }) => (
            <NumberInput
              id={name}
              className={cn(FIELD_INPUT, "tabular-nums")}
              value={typeof field.value === "string" ? field.value : ""}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
            />
          )}
        />
      </Adorned>
    </FieldShell>
  )
}

/** A white card holding a group of related fields, with an optional title. */
export function FieldCard({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="space-y-4 rounded-xl border bg-card/60 p-4 shadow-[0_1px_2px_0_rgb(16_24_40/0.04)]">
      {title && <h4 className="text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">{title}</h4>}
      {children}
    </div>
  )
}

/** Fields side by side on a wide enough form, stacked on a narrow one. */
export function FieldRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid gap-4 @sm:grid-cols-2", className)}>{children}</div>
}
