import type { Metadata } from "next"
import { EditLoanApplication } from "@/features/applications/components/loan-application/edit-loan-application"

export const metadata: Metadata = { title: "Edit application" }

export default async function EditApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <EditLoanApplication id={id} />
}
