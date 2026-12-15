import type { Metadata } from "next"
import { SystemSettingsAdmin } from "@/features/admin/components/system-settings-admin"

export const metadata: Metadata = { title: "System settings" }

export default function Page() {
  return <SystemSettingsAdmin />
}
