"use client"

import { Check } from "lucide-react"
import { FormCard } from "@/components/shared/form-card"
import { Skeleton } from "@/components/ui/skeleton"
import { useSession } from "@/features/auth/hooks/use-session"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { STAFF_ROLE_LABELS } from "@/features/api/schemas/users/users.schema"
import type { CurrentUser } from "@/features/api/types/auth/auth.types"
import { formatRelative } from "@/lib/format/date"
import { initials } from "@/lib/format/name"
import { PERMISSION_GROUPS, PERMISSION_LABELS } from "@/lib/rbac/labels"
import { ROLE_LABELS } from "@/lib/rbac/roles"

/** The account as the API holds it: name, email, role, branch and status. */
function accountFacts(me: CurrentUser): [label: string, value: string][] {
  return [
    ["Full name", `${me.first_name} ${me.last_name}`.trim()],
    ["Work email", me.email],
    ["Role", STAFF_ROLE_LABELS[me.role]],
    ["Branch", me.branch?.name ?? "None"],
    ["Account status", me.is_active ? "Active" : "Disabled"],
    ["Last sign-in", me.last_login ? formatRelative(me.last_login) : "This is your first"],
  ]
}

/** Your details and what your role lets you do. */
export function ProfileSection() {
  const { user, permissions } = useSession()
  const {
    authState: { user: me },
  } = useAuth()
  const groups = PERMISSION_GROUPS.map((g) => ({
    ...g,
    items: permissions.filter((p) => new RegExp(`^(${g.prefix})`).test(p)),
  })).filter((g) => g.items.length)

  return (
    <>
      <FormCard title="Profile" description="Your details are managed by your system administrator.">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl font-semibold text-primary-foreground">
            {initials(user.name)}
          </span>
          <dl className="grid flex-1 gap-x-8 gap-y-4 sm:grid-cols-2">
            {!me && Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-11" />)}
            {me &&
              accountFacts(me)?.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-[13px] text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 truncate text-[15px] font-medium">{value}</dd>
                </div>
              ))}
          </dl>
        </div>
      </FormCard>

      <FormCard title="What you can do" description={`Access that comes with the ${ROLE_LABELS[user.role]} role.`}>
        <div className="grid gap-5 sm:grid-cols-2">
          {groups.map((g) => (
            <div key={g.label}>
              <div className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                {g.label}
              </div>
              <ul className="mt-2 space-y-1.5">
                {g.items.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm">
                    <Check className="size-3.5 shrink-0 text-success" strokeWidth={3} aria-hidden />
                    {PERMISSION_LABELS[p]}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </FormCard>
    </>
  )
}
