"use client"

import { Lock } from "lucide-react"
import { TextField } from "./form-fields"
import type { PersonPrefix } from "./use-fill-person"

const NAME_PARTS = [
  { key: "first_name", label: "First name" },
  { key: "middle_name", label: "Middle name" },
  { key: "last_name", label: "Last name" },
] as const

/**
 * A person's first, middle and last name, filled from their BVN record and read-only, so the name on the application
 * is the one the bank holds. Editable only when the identity service couldn't be reached.
 */
export function NameFields({ prefix, isEditable }: { prefix: PersonPrefix; isEditable: boolean }) {
  return (
    <div className="grid gap-x-5 gap-y-5 sm:col-span-2 sm:grid-cols-3">
      {NAME_PARTS.map(({ key, label }) => (
        <TextField
          key={key}
          name={`${prefix}.${key}`}
          label={label}
          readOnly={!isEditable}
          tabIndex={isEditable ? undefined : -1}
          placeholder={isEditable ? undefined : "From the BVN"}
          className={isEditable ? undefined : "cursor-default bg-muted/60 focus-visible:ring-0"}
        />
      ))}
      {!isEditable && (
        <p className="-mt-3 flex items-center gap-1.5 text-xs text-muted-foreground sm:col-span-3">
          <Lock className="size-3" aria-hidden /> Names come from the BVN record and can&apos;t be changed.
        </p>
      )}
    </div>
  )
}
