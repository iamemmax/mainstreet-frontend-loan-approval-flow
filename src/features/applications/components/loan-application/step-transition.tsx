"use client"

import { useAutoAnimate } from "@formkit/auto-animate/react"
import { AnimatePresence, m, type Variants } from "motion/react"
import type { ReactNode } from "react"
import { EASE_OUT } from "@/components/shared/motion"

type Direction = "forward" | "back"

/** Steps slide in from the side you're heading to, and out the other way. */
const STEP_SLIDE: Variants = {
  enter: (direction: Direction) => ({ opacity: 0, x: direction === "forward" ? 24 : -24 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.3, ease: EASE_OUT } },
  exit: (direction: Direction) => ({
    opacity: 0,
    x: direction === "forward" ? -24 : 24,
    transition: { duration: 0.15, ease: "easeIn" },
  }),
}

/**
 * The current step's content. Moving between steps slides the old one out and the new one in; within a step, cards
 * added or removed (a guarantor, a collateral, a document) ease in and out instead of jumping.
 */
export function StepTransition({
  step,
  direction,
  children,
}: {
  step: number
  direction: Direction
  children: ReactNode
}) {
  const [listRef] = useAutoAnimate<HTMLDivElement>({ duration: 220 })
  return (
    <AnimatePresence mode="wait" initial={false} custom={direction}>
      <m.div
        key={step}
        ref={listRef}
        custom={direction}
        variants={STEP_SLIDE}
        initial="enter"
        animate="center"
        exit="exit"
        className="flex min-h-full flex-col gap-5"
      >
        {children}
      </m.div>
    </AnimatePresence>
  )
}
