import type { Transition, Variants } from "motion/react"

/** The app's one easing curve: quick to start, gentle to land. */
export const EASE_OUT: Transition["ease"] = [0.22, 1, 0.36, 1]

/** Fades and lifts into place. Used by each item of a Stagger, and by Reveal by default. */
export const FADE_UP: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.98 },
  shown: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: EASE_OUT } },
}

/** Where a Reveal comes in from. */
export type RevealFrom = "below" | "left" | "right" | "scale"

/** The starting point for each direction; everything ends in place. */
const START: Record<RevealFrom, { x?: number; y?: number; scale?: number }> = {
  below: { y: 28, scale: 0.98 },
  left: { x: -48 },
  right: { x: 48 },
  scale: { scale: 0.9 },
}

/** Fades in from one side, or scales up, into place. */
export function revealVariants(from: RevealFrom): Variants {
  return {
    hidden: { opacity: 0, ...START[from] },
    shown: { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0.75, ease: EASE_OUT } },
  }
}

/** How far into the viewport something must be before it reveals, and only the first time. */
export const IN_VIEW = { once: true, amount: 0.15 } as const
