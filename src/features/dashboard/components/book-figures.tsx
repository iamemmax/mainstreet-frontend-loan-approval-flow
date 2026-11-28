import { Ban, Banknote, FileText, Workflow } from "lucide-react"
import { FigureStrip, type StripFigure } from "@/components/shared/figure-strip"
import { MoneyText } from "@/components/shared/money-text"
import type { DashboardOverview, LoanTotals } from "@/features/api/types/dashboard/dashboard.types"
import { formatCount, pluralize } from "@/lib/format/money"
import { amountKobo, openApplications } from "../utils/totals"

/** The totals for one status, or zeros when the API leaves it out. */
function statusTotals(overview: DashboardOverview | undefined, status: "ACTIVE" | "CANCELLED"): LoanTotals | undefined {
  if (!overview) return undefined
  return overview.by_status.find((row) => row.status === status) ?? { count: 0, total_amount: "0" }
}

/** The amount, compact, for beside a count. */
function amountAside(totals: LoanTotals | undefined) {
  return totals && <MoneyText value={amountKobo(totals.total_amount)} format="compact" />
}

/** The four headline figures. Counts open the applications list, filtered to their status. */
function bookFigures(overview: DashboardOverview | undefined): StripFigure[] {
  const loans = overview?.loans
  const active = statusTotals(overview, "ACTIVE")
  const cancelled = statusTotals(overview, "CANCELLED")
  const average = loans && loans.count > 0 ? amountKobo(loans.total_amount) / loans.count : 0
  return [
    {
      label: "Applications",
      icon: FileText,
      value: loans && formatCount(loans.count),
      aside: amountAside(loans),
      hint: "Booked, at every stage",
      href: "/applications",
      onNavigate: () => openApplications({}),
    },
    {
      label: "In progress",
      icon: Workflow,
      value: active && formatCount(active.count),
      aside: amountAside(active),
      hint: "Moving through the stages",
      href: "/applications",
      onNavigate: () => openApplications({ status: "ACTIVE" }),
    },
    {
      label: "Cancelled",
      icon: Ban,
      tone: "neutral",
      value: cancelled && formatCount(cancelled.count),
      aside: amountAside(cancelled),
      hint: "Not taken forward",
      href: "/applications",
      onNavigate: () => openApplications({ status: "CANCELLED" }),
    },
    {
      label: "Average loan",
      icon: Banknote,
      value: loans && <MoneyText value={average} format="compact" />,
      hint: loans && `Across ${pluralize(loans.count, "application")}`,
    },
  ]
}

/** The book's headline figures: every application, in progress, cancelled, and the average loan. */
export function BookFigures({ overview }: { overview: DashboardOverview | undefined }) {
  return <FigureStrip figures={bookFigures(overview)} />
}
