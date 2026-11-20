import type { Metadata } from "next"
import { WorkTypesAdmin } from "@/features/admin/components/work-types-admin"

export const metadata: Metadata = { title: "Types of work" }

export default function Page() {
  return <WorkTypesAdmin />
}
