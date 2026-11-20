"use client"

import { m } from "motion/react"
import { useState, type ReactNode } from "react"
import { IN_VIEW, revealVariants, type RevealFrom } from "./presets"

interface RevealProps {
  children: ReactNode
  /** Milliseconds, to stagger a row of items by hand. Prefer Stagger for a list. */
  delay?: number
  /** Where it comes in from: below (the default), the left, the right, or scaling up. */
  from?: RevealFrom
  className?: string
}

/**
 * Fades and lifts its content in the first time it scrolls into view. Sets `data-shown` once it has, so children can
 * animate off it too (e.g. `group-data-[shown=true]:scale-x-100`). Still for anyone who prefers less motion.
 */
export function Reveal({ children, delay = 0, from = "below", className }: RevealProps) {
  const [isShown, setIsShown] = useState(false)
  return (
    <m.div
      data-shown={isShown}
      className={["group", className].filter(Boolean).join(" ")}
      variants={revealVariants(from)}
      initial="hidden"
      whileInView="shown"
      viewport={IN_VIEW}
      transition={{ delay: delay / 1000 }}
      onViewportEnter={() => setIsShown(true)}
    >
      {children}
    </m.div>
  )
}
