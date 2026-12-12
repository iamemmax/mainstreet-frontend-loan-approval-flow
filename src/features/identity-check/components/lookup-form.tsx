"use client"

import { Loader2, ScanSearch } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { IdentityType } from "@/features/api/types/identities/identities.types"
import { cn } from "@/lib/utils"
import { emptyValues, LOOKUPS } from "../utils/lookups"

/**
 * The fields for one kind of lookup and the button that runs it. Checked with the API's own rules before it's sent;
 * the parent runs the request and shows the answer. Remounted per kind, so switching starts empty.
 */
export function LookupForm({
  kind,
  isPending,
  onSubmit,
}: {
  kind: IdentityType
  isPending: boolean
  onSubmit: (values: Record<string, string>) => void
}) {
  const lookup = LOOKUPS[kind]
  const [values, setValues] = useState(() => emptyValues(kind))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const isEmpty = lookup.fields.every((field) => !values[field.name].trim())

  const change = (name: string, value: string, isDigits: boolean | undefined) => {
    setValues((current) => ({ ...current, [name]: isDigits ? value.replace(/\D/g, "") : value }))
    setErrors((current) => ({ ...current, [name]: "" }))
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.trim()]))
    const messages = lookup.validate(trimmed)
    if (messages) {
      setErrors(messages)
      return
    }
    onSubmit(trimmed)
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      {lookup.fields.map((field) => {
        const id = `lookup-${field.name}`
        const error = errors[field.name]
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={id} className={cn(error && "text-destructive")}>
              {field.label}
            </Label>
            <Input
              id={id}
              value={values[field.name]}
              onChange={(event) => change(field.name, event.target.value, field.isDigits)}
              placeholder={field.placeholder}
              maxLength={field.maxLength}
              inputMode={field.isDigits ? "numeric" : undefined}
              autoComplete="off"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-error` : undefined}
              className={cn(field.isDigits && "tabular")}
            />
            {error && (
              <p id={`${id}-error`} className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
        )
      })}
      <Button type="submit" className="w-full" disabled={isPending || isEmpty}>
        {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <ScanSearch aria-hidden />}
        {isPending ? "Checking…" : `Verify ${lookup.label}`}
      </Button>
    </form>
  )
}
