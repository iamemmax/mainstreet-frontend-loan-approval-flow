import { Suspense } from "react"
import { ApplicationPage } from "@/features/applications/components/application-page"

export default async function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <Suspense>
      <ApplicationPage id={id} />
    </Suspense>
  )
}
