"use client"

import type { Control, FieldValues, Path } from "react-hook-form"
import { FormControl, FormDescription, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Switch } from "@/components/ui/switch"

interface ActiveFieldProps<Values extends FieldValues> {
  control: Control<Values>
  name: Path<Values>
  /** What being inactive means, e.g. "Only active branches take new applications." */
  description: string
}

/** The "Active" switch at the bottom of an admin form, across both columns. */
export function ActiveField<Values extends FieldValues>({ control, name, description }: ActiveFieldProps<Values>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="col-span-2 flex items-center justify-between gap-4 rounded-lg border px-4 py-3">
          <div className="space-y-0.5">
            <FormLabel>Active</FormLabel>
            <FormDescription>{description}</FormDescription>
          </div>
          <FormControl>
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          </FormControl>
        </FormItem>
      )}
    />
  )
}
