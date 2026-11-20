"use client"

import { Suspense } from "react"
import { ApplicationsPage } from "@/features/applications/components/applications-page"

export function ApplicationsRoute() {
  return (
    <Suspense>
      <ApplicationsPage />
    </Suspense>
  )
}
