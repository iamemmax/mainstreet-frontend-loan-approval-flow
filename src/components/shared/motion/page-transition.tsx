"use client"

import { m } from "motion/react"
import type { ReactNode } from "react"
import { EASE_OUT } from "./presets"

/** Eases each screen in as it opens: a short fade and lift, so moving around the app feels connected. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <m.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
    >
      {children}
    </m.div>
  )
}
