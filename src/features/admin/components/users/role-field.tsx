"use client"

import { Building2, UserRound } from "lucide-react"
import { useState, type ReactNode } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { ChoiceTiles, type ChoiceTile } from "@/components/shared/choice-tiles"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { STAFF_ROLE_LABELS } from "@/features/api/schemas/users/users.schema"
import type { LoanProductCategory } from "@/features/api/types/loan-products/loan-products.types"
import type { StaffRole } from "@/features/api/types/users/users.types"
import { ROLE_NOTE } from "./role-notes"
import { categoryOfRole, isRoleFor, rolesFor } from "./role-options"

/** Each loan type as a tile, naming the roles only that flow has. */
const LOAN_TYPE_TILES: ChoiceTile<LoanProductCategory>[] = [
  {
    value: "RETAIL",
    label: "Retail",
    description: "Branch manager, branch supervisor",
    icon: <UserRound aria-hidden />,
  },
  { value: "SME", label: "SME", description: "Team lead, head SME", icon: <Building2 aria-hidden /> },
]

/**
 * The loan type as two tiles, then the role from that type's flow beside `branchField`. Some roles only exist on one
 * flow (branch supervisor on retail, team lead on SME), so switching the type clears a role the new type doesn't have. The
 * type only narrows the list: the API reads it from the role. Used inside a form with a `role` field.
 */
export function LoanTypeRoleFields({ branchField }: { branchField: ReactNode }) {
  const { control, setValue } = useFormContext<{ role: StaffRole }>()
  const role = useWatch({ control, name: "role" })
  const [category, setCategory] = useState<LoanProductCategory>(() => categoryOfRole(role))

  const pickCategory = (next: LoanProductCategory) => {
    setCategory(next)
    // The relationship officer is on both flows, so it's always there to fall back to.
    if (!isRoleFor(role, next)) setValue("role", "RELATIONSHIP_OFFICER", { shouldDirty: true, shouldValidate: true })
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <ChoiceTiles
          aria-label="Loan type"
          options={LOAN_TYPE_TILES}
          value={category}
          onChange={pickCategory}
          className="sm:grid-cols-2"
        />
        <p className="text-xs text-muted-foreground">
          Relationship officers, credit analysts and MCC work on both loan types.
        </p>
      </div>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <FormField
          control={control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Role</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {rolesFor(category).map((option) => (
                    <SelectItem key={option} value={option}>
                      {STAFF_ROLE_LABELS[option]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {ROLE_NOTE[role] && <FormDescription>{ROLE_NOTE[role]}</FormDescription>}
              <FormMessage />
            </FormItem>
          )}
        />
        {branchField}
      </div>
    </div>
  )
}
