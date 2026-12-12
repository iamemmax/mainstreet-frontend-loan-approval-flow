import type { Metadata } from "next"
import { RegionsAdmin } from "@/features/admin/components/regions-admin"

export const metadata: Metadata = { title: "Regions" }

export default function Page() {
  return <RegionsAdmin />
}
