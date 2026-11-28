"use client"

import { PageHeader } from "@/components/shared/page-header"
import { stageOfRole } from "@/features/applications/utils/loan-access"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { MyLoansList } from "./my-loans-list"
import { MyWorkFigures } from "./my-work-figures"

/** What the page is for, by whether the person works a stage and whether they book applications. */
function description({ hasStage, isOfficer }: { hasStage: boolean; isOfficer: boolean }) {
  if (isOfficer) return "Applications you've booked, and the ones back with you to work on."
  if (hasStage) return "Applications waiting at your stage, and the ones you've already worked on."
  return "Applications you've worked on, newest first."
}

/**
 * The signed-in person's own work, for every role: their figures at their stage (when they have one) and every
 * application they booked, act on now or worked on before.
 */
export function MyWorkView() {
  const {
    authState: { user },
  } = useAuth()
  const isOfficer = user?.role === "RELATIONSHIP_OFFICER"
  const hasStage = user ? stageOfRole(user.role) !== null : false

  return (
    <div className="space-y-6">
      <PageHeader title="My work" description={description({ hasStage, isOfficer })} />
      <MyWorkFigures />
      <MyLoansList hasStage={hasStage} isOfficer={isOfficer} />
    </div>
  )
}
