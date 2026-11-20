"use client"

import { useFormContext, useWatch } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { LoanApplicationFormValues } from "./schema"

/** Where an owned item sits in the form. */
type OwnedPath = `collaterals.${number}` | `documents.${number}`

const BORROWER = "BORROWER"

/** The picker's value for an owner: "BORROWER", or "GUARANTOR:1" for the second guarantor. */
function pickerValue(owner: string, guarantor: number | null) {
  if (owner === BORROWER) return BORROWER
  return guarantor === null ? "" : `GUARANTOR:${guarantor}`
}

/** "Guarantor 2 · Ada Obi", or just "Guarantor 2" before their name is typed. */
function guarantorLabel(index: number, firstName: string, lastName: string) {
  const name = `${firstName} ${lastName}`.trim()
  return name ? `Guarantor ${index + 1} · ${name}` : `Guarantor ${index + 1}`
}

/** Who a collateral or document belongs to: the borrower, or one of the guarantors on the form. */
export function OwnerField({ path }: { path: OwnedPath }) {
  const { control, setValue } = useFormContext<LoanApplicationFormValues>()
  const [owner, guarantors] = useWatch({ control, name: [`${path}.owner`, "guarantors"] })

  const choose = (value: string) => {
    const options = { shouldDirty: true, shouldValidate: true }
    if (value === BORROWER) {
      setValue(`${path}.owner`, "BORROWER", options)
      setValue(`${path}.guarantor`, null, options)
      return
    }
    setValue(`${path}.owner`, "GUARANTOR", options)
    setValue(`${path}.guarantor`, Number(value.split(":")[1]), options)
  }

  return (
    <FormField
      control={control}
      name={`${path}.guarantor`}
      render={({ field }) => (
        <FormItem>
          <FormLabel>Belongs to</FormLabel>
          <Select value={pickerValue(owner, field.value)} onValueChange={choose}>
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose which guarantor" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              <SelectItem value={BORROWER}>Borrower</SelectItem>
              {guarantors.map((guarantor, index) => (
                <SelectItem key={index} value={`GUARANTOR:${index}`}>
                  {guarantorLabel(index, guarantor.first_name, guarantor.last_name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
