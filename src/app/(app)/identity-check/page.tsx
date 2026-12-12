import type { Metadata } from "next"
import { IdentityCheckView } from "@/features/identity-check/components/identity-check-view"

export const metadata: Metadata = { title: "Identity check" }

export default function IdentityCheckPage() {
  return <IdentityCheckView />
}
