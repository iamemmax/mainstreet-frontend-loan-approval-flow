"use client"

import { m } from "motion/react"
import type { ReactNode } from "react"
import { FADE_UP, IN_VIEW } from "./presets"

/**
 * A list whose items fade up one after another when it scrolls into view. Wrap each child in StaggerItem.
 * `as` picks the element, e.g. "ul" with StaggerItem as "li".
 */
export function Stagger({
  children,
  className,
  gap = 0.07,
  as = "div",
  "aria-label": ariaLabel,
}: {
  children: ReactNode
  className?: string
  /** Seconds between items. */
  gap?: number
  as?: "div" | "ul" | "ol" | "section"
  "aria-label"?: string
}) {
  const Element = m[as]
  return (
    <Element
      aria-label={ariaLabel}
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={IN_VIEW}
      variants={{ hidden: {}, shown: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </Element>
  )
}

/** One item of a Stagger. */
export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: ReactNode
  className?: string
  as?: "div" | "li"
}) {
  const Element = m[as]
  return (
    <Element className={className} variants={FADE_UP}>
      {children}
    </Element>
  )
}
