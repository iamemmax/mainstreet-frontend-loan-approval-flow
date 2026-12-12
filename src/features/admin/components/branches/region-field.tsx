"use client"

import type { Control } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRegions } from "@/features/api/regions/list-regions"
import type { BranchFormValues } from "./branch-form-dialog"

/** What the region picker says before one is chosen. */
function regionPlaceholder(isPending: boolean, isError: boolean, isEmpty: boolean) {
  if (isPending) return "Loading regions…"
  if (isError) return "Couldn't load regions"
  if (isEmpty) return "Add a region first"
  return "Choose a region"
}

/** The region a branch is in, picked from the live regions. */
export function RegionField({ control }: { control: Control<BranchFormValues> }) {
  const { data, isPending, isError } = useRegions({ page_size: 100 })
  const regions = data?.results ?? []
  return (
    <FormField
      control={control}
      name="region_id"
      render={({ field }) => (
        <FormItem className="col-span-2">
          <FormLabel>Region</FormLabel>
          <Select value={field.value} onValueChange={field.onChange} disabled={isPending || isError}>
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={regionPlaceholder(isPending, isError, regions.length === 0)} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {regions.map((region) => (
                <SelectItem key={region.id} value={region.id}>
                  {region.name} <span className="text-muted-foreground">{region.code}</span>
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
