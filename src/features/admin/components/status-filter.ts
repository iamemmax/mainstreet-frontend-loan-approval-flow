import type { FilterDef } from "@/components/shared/filter-bar"

/** The Active / Inactive filter shared by the admin lists. */
export const STATUS_FILTER: FilterDef = {
  type: "faceted",
  key: "status",
  label: "Status",
  options: [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ],
}

/** The API's `is_active` from the status filter: picking one filters by it; both or neither shows everything. */
export function activeFilter(statuses: string[] | undefined): boolean | undefined {
  if (statuses?.length !== 1) return undefined
  return statuses[0] === "active"
}
