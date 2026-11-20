"use client"

import { Switch } from "@/components/ui/switch"

interface ActiveToggleProps {
  /** The record's name, for the switch's accessible label. */
  name: string
  isActive: boolean
  isPending: boolean
  onChange: (isActive: boolean) => void
}

/** A table cell's on/off switch with "Active" or "Inactive" beside it. */
export function ActiveToggle({ name, isActive, isPending, onChange }: ActiveToggleProps) {
  return (
    <div className="flex items-center gap-2.5">
      <Switch checked={isActive} disabled={isPending} aria-label={`${name} active`} onCheckedChange={onChange} />
      <span className="text-muted-foreground">{isActive ? "Active" : "Inactive"}</span>
    </div>
  )
}
