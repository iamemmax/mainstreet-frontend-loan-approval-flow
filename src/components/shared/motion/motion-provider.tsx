"use client"

import { domAnimation, LazyMotion, MotionConfig } from "motion/react"
import type { ReactNode } from "react"

/**
 * Loads Motion's small animation bundle once for the whole app, and turns movement off for anyone whose device asks
 * for reduced motion. Components animate with `m.*` (not `motion.*`), which keeps the bundle light.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}
