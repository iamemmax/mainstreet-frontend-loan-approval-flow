import { History, Info, TriangleAlert, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

/**
 * Pass to DialogContent: the modal parts below bring their own padding. The header and footer stay put and only
 * the body scrolls, also when the parts sit inside a <form>.
 */
export const MODAL_CONTENT =
  "flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden rounded-2xl p-0 [&>form]:flex [&>form]:min-h-0 [&>form]:flex-col sm:max-w-[460px] [&>[data-slot=dialog-close]]:top-[1.625rem] [&>[data-slot=dialog-close]]:right-5 [&>[data-slot=dialog-close]]:z-10"

/** Add to MODAL_CONTENT for a modal with fields side by side: wider on screens that fit it. */
export const MODAL_WIDE = "sm:max-w-[600px]"

export type ModalTone = "primary" | "danger" | "warning" | "success"

/** Each tone: a faint wash for the header band, the icon colour, and the step bar. */
const TONE: Record<ModalTone, { band: string; icon: string; bar: string }> = {
  primary: { band: "from-primary/[0.06]", icon: "text-primary ring-primary/15", bar: "bg-primary" },
  danger: { band: "from-destructive/[0.07]", icon: "text-destructive ring-destructive/20", bar: "bg-destructive" },
  warning: { band: "from-warning/[0.10]", icon: "text-warning ring-warning/25", bar: "bg-warning" },
  success: { band: "from-success/[0.08]", icon: "text-success ring-success/20", bar: "bg-success" },
}

interface ModalHeaderProps {
  icon: LucideIcon
  tone?: ModalTone
  title: ReactNode
  /** One short line under the title. */
  description?: ReactNode
  /** What the dialog is about, shown as chips: reference, applicant, amount. */
  meta?: ReactNode[]
  step?: { current: number; total: number }
}

export function ModalHeader({ icon: Icon, tone = "primary", title, description, meta, step }: ModalHeaderProps) {
  const t = TONE[tone]
  return (
    <div className={cn("shrink-0 border-b bg-gradient-to-b to-transparent px-6 pt-5 pb-4", t.band)}>
      <div className="flex items-start gap-3.5 pr-8">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl bg-card shadow-xs ring-1 ring-inset",
            t.icon,
          )}
        >
          <Icon className="size-[18px]" aria-hidden />
        </span>
        <div className="min-w-0 pt-px">
          <DialogTitle className="text-base leading-6 font-semibold tracking-tight">{title}</DialogTitle>
          {description ? (
            <DialogDescription className="mt-0.5 text-[13px] leading-5 text-pretty">{description}</DialogDescription>
          ) : (
            <DialogDescription className="sr-only">{title}</DialogDescription>
          )}
        </div>
      </div>
      {meta && meta.length > 0 && (
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {meta.map((m, i) => (
            <span
              key={i}
              className="inline-flex h-6 max-w-full items-center truncate rounded-md border border-border/80 bg-card px-2 text-xs font-medium text-foreground/80"
            >
              {m}
            </span>
          ))}
        </div>
      )}
      {step && (
        <div className="mt-4 flex items-center gap-3">
          <div className="flex flex-1 gap-1.5" aria-hidden>
            {Array.from({ length: step.total }, (_, i) => (
              <span
                key={i}
                className={cn("h-1 flex-1 rounded-full transition-colors", i < step.current ? t.bar : "bg-border")}
              />
            ))}
          </div>
          <span className="tabular text-[11px] font-medium text-muted-foreground">
            Step {step.current} of {step.total}
          </span>
        </div>
      )}
    </div>
  )
}

/** The modal's content. The only part that scrolls when the modal is taller than the screen. */
export function ModalBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-6 py-5", className)}>
      {children}
    </div>
  )
}

/**
 * The action buttons, always in view below the body: equal widths side by side, the main action last. `aside` (e.g.
 * "Recorded in the stage history") sits centred underneath as one quiet line, so it never squeezes the buttons.
 */
export function ModalFooter({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="shrink-0 border-t bg-card px-6 pt-4 pb-3.5">
      <div className="flex flex-col-reverse gap-2.5 *:h-10 sm:flex-row sm:*:flex-1">{children}</div>
      {aside && (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
          <History className="size-3 shrink-0" aria-hidden />
          {aside}
        </p>
      )}
    </div>
  )
}

/** What the action applies to, as a compact two-column summary. */
export function ModalFacts({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-border/70 bg-muted/30 px-4 py-3.5">
      {items.map((f) => (
        <div key={f.label} className="min-w-0">
          <dt className="text-[11px] font-medium tracking-[0.04em] text-muted-foreground uppercase">{f.label}</dt>
          <dd className="mt-0.5 truncate text-sm font-medium">{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Each note tone's colours; "info" is a quiet aside rather than a warning. */
const NOTE_TONE = {
  danger: "bg-destructive/[0.06] text-destructive",
  warning: "bg-warning/10 text-warning",
  info: "bg-muted/60 text-muted-foreground",
} as const

/** A short note above the fields: a warning by default, or a quiet aside with `tone="info"`. */
export function ModalNote({ children, tone = "danger" }: { children: ReactNode; tone?: keyof typeof NOTE_TONE }) {
  const Icon = tone === "info" ? Info : TriangleAlert
  return (
    <p role="note" className={cn("flex gap-2.5 rounded-xl px-3.5 py-3 text-[13px] leading-relaxed", NOTE_TONE[tone])}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  )
}

/** A titled group of fields inside a modal body, e.g. "Who they are" then "Where they work". */
export function ModalSection({
  title,
  description,
  children,
  className,
}: {
  title: string
  description?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section aria-label={title} className="space-y-3">
      <div>
        <h3 className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{title}</h3>
        {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
      </div>
      <div className={className}>{children}</div>
    </section>
  )
}
