import type { LucideIcon } from "lucide-react"
import { m } from "motion/react"
import { cn } from "@/lib/utils"

/** How far each chip leans. */
const TILT = {
  left: "-rotate-6",
  right: "rotate-6",
  none: "",
}

/**
 * A small white card that floats over a picture: an icon, a label and an optional figure. It pops in when it scrolls
 * into view, a beat after the picture. Decorative, so it's hidden from screen readers. Place it with `className`
 * (e.g. "absolute -left-6 top-10").
 */
export function FloatingChip({
  icon: Icon,
  label,
  value,
  tilt = "none",
  delay = 0.5,
  className,
}: {
  icon?: LucideIcon
  label: string
  /** A figure under the label, e.g. "₦18,500,000". */
  value?: string
  tilt?: keyof typeof TILT
  /** Seconds after it comes into view before it pops in. */
  delay?: number
  className?: string
}) {
  return (
    <m.div
      aria-hidden
      initial={{ opacity: 0, scale: 0.6 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 260, damping: 18, delay }}
      className={cn(
        "flex items-center gap-2.5 rounded-2xl bg-card px-3.5 py-2.5 shadow-[0_16px_40px_-16px_rgb(40_10_40/0.35)] ring-1 ring-foreground/5",
        TILT[tilt],
        className,
      )}
    >
      {Icon && (
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-success/12 text-success">
          <Icon className="size-3.5" strokeWidth={2.5} />
        </span>
      )}
      <span className="leading-tight">
        <span className="block text-[11px] font-medium text-muted-foreground">{label}</span>
        {value && <span className="tabular block text-sm font-semibold">{value}</span>}
      </span>
    </m.div>
  )
}
