import {
  Building2,
  CalendarDays,
  Info,
  Loader2,
  Mail,
  MapPin,
  ScanSearch,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import type { IdentityType } from "@/features/api/types/identities/identities.types"
import { LOOKUPS } from "../utils/lookups"

interface ReturnedItem {
  icon: LucideIcon
  label: string
}

/** What a person's lookup brings back. */
const PERSON_RETURNS: ReturnedItem[] = [
  { icon: UserRound, label: "Full name on the record" },
  { icon: CalendarDays, label: "Date of birth" },
  { icon: Mail, label: "Phone and email" },
  { icon: ShieldCheck, label: "Watchlist status" },
]

/** What each lookup brings back, shown before the first one of its kind. */
const RETURNS: Record<IdentityType, ReturnedItem[]> = {
  BVN: PERSON_RETURNS,
  NIN: PERSON_RETURNS,
  CAC: [
    { icon: Building2, label: "Registered business name" },
    { icon: MapPin, label: "Business address" },
    { icon: CalendarDays, label: "Registration date" },
    { icon: Info, label: "Company status" },
  ],
  DRIVERS_LICENSE: PERSON_RETURNS,
}

/** Before any lookup of this kind: what to do, and what comes back. */
export function ResultEmpty({ kind }: { kind: IdentityType }) {
  const lookup = LOOKUPS[kind]
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <ScanSearch className="size-6" aria-hidden />
      </span>
      <h2 className="mt-4 text-base font-semibold">No {lookup.label} lookup yet</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Enter the details and verify. The identity service&apos;s answer for this {lookup.title.toLowerCase()} shows
        here.
      </p>
      <p className="mt-6 text-xs font-medium text-muted-foreground">What comes back</p>
      <ul className="mt-2 grid w-full max-w-md gap-2 text-left @md:grid-cols-2">
        {RETURNS[kind].map((item) => (
          <li key={item.label} className="flex items-center gap-2.5 rounded-lg bg-muted/50 px-3 py-2 text-sm">
            <item.icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** While the identity service answers: the report's shape, and what's happening. */
export function ResultLoading({ label }: { label: string }) {
  return (
    <div aria-busy="true">
      <div className="flex items-center gap-3 border-b px-5 py-3.5 sm:px-6">
        <Loader2 className="size-5 animate-spin text-primary" aria-hidden />
        <p className="text-sm font-medium">Checking the {label} with the identity service…</p>
      </div>
      <div className="flex items-center gap-4 px-5 pt-5 sm:px-6">
        <Skeleton className="size-14 rounded-2xl" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="space-y-2 px-5 py-5 sm:px-6">
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    </div>
  )
}
