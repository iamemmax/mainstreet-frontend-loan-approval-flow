import type { Metadata } from "next"
import { SectorsAdmin } from "@/features/admin/components/sectors-admin"

export const metadata: Metadata = { title: "Sectors" }

export default function Page() {
  return <SectorsAdmin />
}
