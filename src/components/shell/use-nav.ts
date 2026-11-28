"use client"

import { useMemo } from "react"
import { useSession } from "@/features/auth/hooks/use-session"
import { useMyWork } from "@/features/api/dashboard/my-work"
import { useApplications } from "@/features/applications/hooks/use-applications"
import { can, canAny } from "@/lib/rbac/can"
import { NAV_GROUPS, type NavGroup } from "./nav"

export function useVisibleNav(): NavGroup[] {
  const session = useSession()
  return useMemo(
    () =>
      NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => canAny(session, [i.permission].flat())) })).filter(
        (g) => g.items.length > 0,
      ),
    [session],
  )
}

/** Most specific nav item matching the path, for active state. */
export function isActivePath(pathname: string, href: string, allHrefs: string[]): boolean {
  if (pathname !== href && !pathname.startsWith(href + "/")) return false
  return !allHrefs.some(
    (h) => h !== href && h.startsWith(href + "/") && (pathname === h || pathname.startsWith(h + "/")),
  )
}

export interface NavCount {
  value: number
  /** Something needs attention, e.g. work returned — shown in red. */
  urgent: boolean
  label: string
}

/** Live counts for the sidebar, keyed by nav href. Only fetched for roles that can see the item. */
export function useNavCounts(): Record<string, NavCount> {
  const session = useSession()
  const finance = can(session, "handover:view")
  const { data: work } = useMyWork()
  const { data: handover } = useApplications({ status: ["offer_accepted"], pageSize: 5 }, { enabled: finance })

  const counts: Record<string, NavCount> = {}
  // Roles without a stage have nothing waiting for them, so they get no count.
  if (work && work.stages.length > 0) {
    const { awaiting, returned } = work
    counts["/my-work"] = {
      value: awaiting.count,
      urgent: returned.count > 0,
      label: returned.count
        ? `${awaiting.count} waiting for you, ${returned.count} returned`
        : `${awaiting.count} waiting for you`,
    }
  }
  if (handover)
    counts["/handover"] = { value: handover.total, urgent: false, label: `${handover.total} awaiting handover` }
  return counts
}
