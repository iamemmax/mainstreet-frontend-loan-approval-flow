import {
  SlidersHorizontal,
  BriefcaseBusiness,
  Building2,
  Factory,
  ChartColumn,
  FileText,
  History,
  Inbox,
  LayoutDashboard,
  Landmark,
  MapPinned,
  Package,
  ScanSearch,
  Users,
  Settings,
  type LucideIcon,
} from "lucide-react"
import type { Permission } from "@/lib/rbac/permissions"

export interface NavItem {
  title: string
  href: string
  icon: LucideIcon
  /** Any one of these shows the item. */
  permission: Permission | Permission[]
  /** Shown in the command palette to help search. */
  keywords?: string[]
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

/** Navigation is filtered by permission; the same permissions guard the routes. */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        permission: "application:view",
        keywords: ["home", "overview", "pipeline"],
      },
    ],
  },
  {
    label: "Work",
    items: [
      {
        title: "My work",
        href: "/my-work",
        icon: Inbox,
        // Everyone has applications they booked, act on or worked on.
        permission: "application:view",
        keywords: ["approvals", "queue", "pending"],
      },
      {
        title: "Loan Applications",
        href: "/applications",
        icon: FileText,
        permission: "application:view",
        keywords: ["loans", "pipeline"],
      },
      {
        title: "Identity check",
        href: "/identity-check",
        icon: ScanSearch,
        permission: "identity:verify",
        keywords: ["bvn", "nin", "cac", "crc", "driver's licence", "verify", "kyc"],
      },
    ],
  },
  {
    label: "Finance",
    items: [
      {
        title: "Finance handover",
        href: "/handover",
        icon: Landmark,
        permission: "handover:view",
        keywords: ["disbursement", "accepted"],
      },
    ],
  },
  {
    label: "Insights",
    items: [
      {
        title: "Reports",
        href: "/reports",
        icon: ChartColumn,
        permission: "reports:view",
        keywords: ["dashboard", "analytics"],
      },
      {
        title: "Activity log",
        href: "/activity",
        icon: History,
        // Every staff role reads the activity trail.
        permission: "application:view",
        keywords: ["audit", "sign-ins", "changes", "who did what"],
      },
    ],
  },
  {
    label: "Administration",
    items: [
      { title: "Users", href: "/admin/users", icon: Users, permission: "admin:users" },
      { title: "Regions", href: "/admin/regions", icon: MapPinned, permission: "admin:branches" },
      { title: "Branches", href: "/admin/branches", icon: Building2, permission: "admin:branches" },
      {
        title: "Sectors",
        href: "/admin/sectors",
        icon: Factory,
        permission: "admin:sectors",
        keywords: ["industry", "business"],
      },
      {
        title: "Types of work",
        href: "/admin/work-types",
        icon: BriefcaseBusiness,
        permission: "admin:sectors",
        keywords: ["occupation", "trade", "business"],
      },
      {
        title: "Loan products",
        href: "/admin/products",
        icon: Package,
        permission: "admin:products",
        keywords: ["rates", "fees", "tenor"],
      },
      {
        title: "System settings",
        href: "/admin/settings",
        icon: SlidersHorizontal,
        permission: "admin:workflow",
        keywords: ["constants", "team email", "inbox", "credit analyst", "mcc", "bcc", "head retail"],
      },
    ],
  },
  {
    label: "Account",
    items: [
      {
        title: "Settings",
        href: "/settings",
        icon: Settings,
        permission: "application:view",
        keywords: ["pin", "profile", "delegation", "out of office", "theme", "notifications"],
      },
    ],
  },
]

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items)
