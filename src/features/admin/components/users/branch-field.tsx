"use client"

import { useFormContext } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useBranches } from "@/features/api/branches/list-branches"

/** What the branch picker says before one is chosen. */
function branchPlaceholder(isPending: boolean, isError: boolean) {
  if (isPending) return "Loading branches…"
  if (isError) return "Couldn't load branches"
  return "Choose a branch"
}

/** The branch someone works from, picked from the active branches with each one's region. Inside a form with `branch_id`. */
export function BranchField() {
  const { control } = useFormContext<{ branch_id: string }>()
  const { data, isPending, isError } = useBranches({ is_active: true, page_size: 100 })
  const branches = data?.results ?? []
  return (
    <FormField
      control={control}
      name="branch_id"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Branch</FormLabel>
          <Select value={field.value} onValueChange={field.onChange} disabled={isPending || isError}>
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={branchPlaceholder(isPending, isError)} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {branches.map((branch) => (
                <SelectItem key={branch.id} value={branch.id}>
                  {branch.name}
                  {branch.region && <span className="text-muted-foreground">{branch.region.name}</span>}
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
