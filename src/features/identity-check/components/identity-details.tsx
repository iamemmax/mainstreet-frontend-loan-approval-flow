import { Building2, CalendarDays, Info, Mail, MapPin, Phone, UserRound, type LucideIcon } from "lucide-react"
import type { Identity } from "@/features/api/types/identities/identities.types"
import { readableDate, readableDetails } from "../utils/lookups"

interface DetailRow {
  icon: LucideIcon
  label: string
  value: string
}

/** An icon for the service's extra details, by what the label says. */
function detailIcon(label: string): LucideIcon {
  const lower = label.toLowerCase()
  if (lower.includes("address")) return MapPin
  if (lower.includes("date")) return CalendarDays
  return Info
}

/** The rows of each group that the service returned; empty groups are left out. */
function detailGroups(identity: Identity): { title: string; rows: DetailRow[] }[] {
  const groups = [
    {
      title: "Company",
      rows: [
        { icon: Building2, label: "Business name", value: identity.business_name },
        ...readableDetails(identity.details).map(([label, value]) => ({ icon: detailIcon(label), label, value })),
      ],
    },
    {
      title: "Personal",
      rows: [
        { icon: UserRound, label: "First name", value: identity.first_name },
        { icon: UserRound, label: "Last name", value: identity.last_name },
        { icon: CalendarDays, label: "Date of birth", value: readableDate(identity.date_of_birth) },
      ],
    },
    {
      title: "Contact",
      rows: [
        { icon: Phone, label: "Phone", value: identity.phone_number },
        { icon: Mail, label: "Email", value: identity.email },
      ],
    },
  ]
  return groups
    .map((group) => ({ ...group, rows: group.rows.filter((row) => row.value.trim()) }))
    .filter((group) => group.rows.length > 0)
}

/** Everything the service returned about the identity, grouped, each line with its icon. */
export function IdentityDetails({ identity }: { identity: Identity }) {
  const groups = detailGroups(identity)
  if (groups.length === 0) {
    return <p className="px-5 py-5 text-sm text-muted-foreground sm:px-6">The service returned no further details.</p>
  }
  return (
    <div className="space-y-5 px-5 py-5 sm:px-6">
      {groups.map((group) => (
        <section key={group.title}>
          <h3 className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            {group.title}
          </h3>
          <dl className="grid overflow-hidden rounded-xl border border-border/80 @lg:grid-cols-2">
            {group.rows.map((row) => (
              <div
                key={row.label}
                className="-mt-px -ml-px flex min-w-0 items-start gap-3 border-t border-l border-border/70 px-4 py-3"
              >
                <row.icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{row.label}</dt>
                  <dd className="mt-0.5 text-sm font-medium break-words">{row.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}
