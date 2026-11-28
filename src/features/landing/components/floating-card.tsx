"use client"

import type { ReactNode } from "react"
import { m } from "motion/react"
import { cn } from "@/lib/utils"

/**
 * A white card that pops in over a picture once it scrolls into view, like `FloatingChip` but holding any content.
 * Decorative, so it's hidden from screen readers. Place it with `className` (e.g. "absolute -left-6 bottom-10").
 */
export function FloatingCard({
  children,
  delay = 0.5,
  className,
}: {
  children: ReactNode
  /** Seconds after it comes into view before it pops in. */
  delay?: number
  className?: string
}) {
  return (
    <m.div
      aria-hidden
      initial={{ opacity: 0, y: 16, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 240, damping: 20, delay }}
      className={cn(
        "rounded-2xl bg-card p-3.5 shadow-[0_24px_50px_-20px_rgb(40_10_40/0.4)] ring-1 ring-foreground/5",
        className,
      )}
    >
      {children}
    </m.div>
  )
}

/** The credit score an analyst sees: the number, its risk band, and repayments against the 40% limit. */
export function CreditScoreCard({ className, delay }: { className?: string; delay?: number }) {
  return (
    <FloatingCard delay={delay} className={cn("w-48", className)}>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        Credit score
        <span className="rounded-full bg-success/12 px-1.5 py-0.5 text-[10px] font-medium text-success">Low risk</span>
      </div>
      <div className="tabular mt-1 text-2xl leading-none font-semibold">
        770 <span className="text-xs font-normal text-muted-foreground">/ 1000</span>
      </div>
      <div className="mt-3 flex justify-between text-[10px] text-muted-foreground">
        <span>Repayments vs income</span>
        <span className="tabular font-semibold text-foreground">26%</span>
      </div>
      <div className="relative mt-1 h-1.5 rounded-full bg-muted">
        <div className="h-full w-[32%] rounded-full bg-success" />
        <span className="absolute -top-0.5 left-1/2 h-2.5 w-0.5 rounded-full bg-foreground/50" />
      </div>
      <div className="mt-1 text-right text-[9.5px] text-muted-foreground">40% limit</div>
    </FloatingCard>
  )
}
