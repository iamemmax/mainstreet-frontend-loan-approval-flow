"use client"

import { useWorkTypes } from "@/features/api/work-types/list-work-types"
import { SelectField } from "./form-fields"
import { workTypeLabel } from "./work-type-label"

interface WorkTypeSelectProps {
  sectorId: string
  /** The chosen sector's name, which names the field, e.g. "Services" → "Service rendered". */
  sectorName: string | undefined
  disabled?: boolean
}

/** What the dropdown says before one is picked. */
function placeholderFor(sectorId: string, isPending: boolean, isError: boolean, count: number, label: string) {
  if (!sectorId) return "Choose a sector first"
  if (isPending) return "Loading…"
  if (isError) return "Couldn't load"
  if (count === 0) return "Nothing set up for this sector"
  return `Choose the ${label.toLowerCase()}`
}

/** The sector's active types of work in a dropdown, named for the sector. 100 is the API's page limit. */
export function WorkTypeSelect({ sectorId, sectorName, disabled }: WorkTypeSelectProps) {
  const { data, isPending, isError } = useWorkTypes(
    { sector: sectorId ? [sectorId] : undefined, is_active: true, page_size: 100 },
    { enabled: Boolean(sectorId) },
  )
  const options = data?.results.map((workType) => ({ value: workType.id, label: workType.name })) ?? []
  const label = workTypeLabel(sectorName)
  const isEmpty = Boolean(sectorId) && !isPending && !isError && options.length === 0
  return (
    <SelectField
      name="loan_applicant.type_of_work_id"
      label={label}
      options={options}
      disabled={disabled || !sectorId || isPending || isError || options.length === 0}
      placeholder={placeholderFor(sectorId, isPending, isError, options.length, label)}
      // Officers can't add types of work; an administrator adds them under Administration → Types of work.
      description={isEmpty && "Ask an administrator to add it under Types of work."}
    />
  )
}
