import { useSectors } from "@/features/api/sectors/list-sectors"

/** Every sector as `{ value, label }`, for the work types' sector picker and filter. 100 is the API's page limit. */
export function useSectorOptions({ activeOnly = false } = {}) {
  const query = useSectors({ page_size: 100, is_active: activeOnly ? true : undefined })
  const options = query.data?.results.map((sector) => ({ value: sector.id, label: sector.name })) ?? []
  return { options, isPending: query.isPending, isError: query.isError }
}
