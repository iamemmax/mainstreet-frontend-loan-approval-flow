import type { Metadata } from "next"
import { LandingPage } from "@/features/landing/components/landing-page"
import { BRAND } from "@/lib/brand"

export const metadata: Metadata = {
  title: { absolute: `${BRAND.product_name} · ${BRAND.bank_short_name}` },
  description: `${BRAND.product_name} brings ${BRAND.bank_name}'s lending teams into one workspace, from application to finance.`,
}

export default function RootPage() {
  return <LandingPage />
}
