import type { ReactNode } from "react"
import { PageTransition } from "@/components/shared/motion"

/** Re-mounts on every navigation inside the app, so each screen eases in as it opens. */
export default function AppTemplate({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>
}
