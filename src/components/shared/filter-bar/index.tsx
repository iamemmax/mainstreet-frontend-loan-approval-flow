"use client"

import { type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { type FilterDef, type FilterState, keysOf } from "./state"
import { AmountFilter, DateFilter, FacetedFilter, SearchFilter } from "./filters"

export { type FacetOption, type FilterDef, type FilterState, useFilterState } from "./state"

interface FilterBarProps {
  defs: readonly FilterDef[]
  state: FilterState
  /** Right-aligned slot, e.g. export or saved views. */
  actions?: ReactNode
  /** Shares the first row with the search box, e.g. quick-view tabs; the filter chips then get their own row. */
  leading?: ReactNode
  /**
   * One row for a short toolbar: `leading` on the left, the filter chips and search together on the right. Use it
   * when there are only a few filters, so the second row isn't mostly empty.
   */
  inline?: boolean
  className?: string
}

/** Search plus filter chips. Sits at the top of a table card (see DataTable `toolbar`). */
export function FilterBar({ defs, state, actions, leading, inline, className }: FilterBarProps) {
  const search = defs.find((d) => d.type === "search")
  const filters = defs.filter((d) => d.type !== "search")
  const active = filters.flatMap(keysOf).filter((k) => state.values[k] !== null).length

  // Inline, the chips stay together on one line and the toolbar wraps around them instead.
  const chips = (
    <div className={cn("flex items-center gap-2", inline ? "shrink-0 flex-wrap sm:flex-nowrap" : "flex-1 flex-wrap")}>
      {filters.map((def) => {
        switch (def.type) {
          case "faceted":
            return <FacetedFilter key={def.key} def={def} state={state} />
          case "dateRange":
            return <DateFilter key={def.fromKey} def={def} state={state} />
          case "amountRange":
            return <AmountFilter key={def.minKey} def={def} state={state} />
          default:
            return null
        }
      })}
      {active > 0 && (
        <button
          type="button"
          onClick={() => state.set(Object.fromEntries(filters.flatMap(keysOf).map((k) => [k, null])))}
          className="h-9 rounded-lg px-2.5 text-[13px] font-medium text-primary transition-colors hover:bg-primary/[0.06]"
        >
          Clear all ({active})
        </button>
      )}
    </div>
  )

  if (inline) {
    // One row that wraps: without room, the filters and search move under the quick views and fill that line.
    return (
      <div className={cn("flex flex-wrap items-center gap-3", className)} role="search">
        {leading && <div className="max-w-full min-w-0">{leading}</div>}
        <div className="flex w-full grow flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:justify-between">
          {chips}
          {search && <SearchFilter def={search} state={state} className="sm:w-72 xl:w-72" />}
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      </div>
    )
  }

  if (leading) {
    return (
      <div className={cn("space-y-3", className)} role="search">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {leading}
          {search && <SearchFilter def={search} state={state} />}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {chips}
          {actions && <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-3 xl:flex-row xl:items-start", className)} role="search">
      {search && <SearchFilter def={search} state={state} />}
      {chips}
      {actions && <div className="flex shrink-0 items-center gap-2 xl:ml-auto">{actions}</div>}
    </div>
  )
}
