"use client"

import { FilePlus, FileText, Inbox } from "lucide-react"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import { stageOfRole } from "@/features/applications/utils/loan-access"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { useSession } from "@/features/auth/hooks/use-session"
import { formatDate } from "@/lib/format/date"
import { useNow } from "@/hooks/use-now"
import { greeting, openApplications } from "../utils/totals"
import { MyLoansCard } from "./my-loans-card"
import { OverviewSection } from "./overview-section"

/** Relationship officers book; other stage holders open their queue; everyone else browses the applications. */
function PrimaryAction({ isOfficer, stage }: { isOfficer: boolean; stage: ReturnType<typeof stageOfRole> }) {
  if (isOfficer) {
    return (
      <Button asChild>
        <Link href="/applications/new">
          <FilePlus aria-hidden /> New application
        </Link>
      </Button>
    )
  }
  if (stage) {
    return (
      <Button asChild>
        <Link href="/applications" onClick={() => openApplications({ stage, status: "ACTIVE" })}>
          <Inbox aria-hidden /> {LOAN_STAGE_LABELS[stage]} queue
        </Link>
      </Button>
    )
  }
  return (
    <Button variant="outline" asChild>
      <Link href="/applications">
        <FileText aria-hidden /> View applications
      </Link>
    </Button>
  )
}

/**
 * The staff home page: the signed-in person's work at their stage, the book at a glance, and the applications they're
 * involved in. Relationship officers see figures for the applications they booked; every other role, all of them.
 */
export function DashboardView() {
  const { user } = useSession()
  const {
    authState: { user: apiUser },
  } = useAuth()
  const now = useNow(60_000)
  const isOfficer = apiUser?.role === "RELATIONSHIP_OFFICER"
  const stage = apiUser ? stageOfRole(apiUser.role) : null

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={formatDate(now, "EEEE, d MMMM yyyy")}
        title={`${greeting(now)}, ${user.name.split(" ")[0]}`}
        description={
          isOfficer
            ? "Your applications, from booking to disbursement."
            : "Where applications stand, and what's waiting for you."
        }
        actions={<PrimaryAction isOfficer={isOfficer} stage={stage} />}
      />
      <OverviewSection />
      <MyLoansCard hasStage={stage !== null} isOfficer={isOfficer} />
    </div>
  )
}
