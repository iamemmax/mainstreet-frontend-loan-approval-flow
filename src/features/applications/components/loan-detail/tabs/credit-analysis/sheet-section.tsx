import type { ReactNode } from "react"

/** Table heads across the sheet: a soft brand tint with plum text, like the bank's CAM template. */
export const SHEET_HEAD = "bg-primary/[0.07] text-xs text-primary dark:bg-primary/[0.12]"

/** Table totals across the sheet: a soft amber band, the colour the CAM uses for totals. */
export const SHEET_TOTAL = "border-t bg-warning/[0.09] font-semibold"

/** One part of the appraisal sheet, under a plum title band as on the bank's CAM template. */
export function SheetSection({
  title,
  description,
  children,
}: {
  title: string
  description?: ReactNode
  children: ReactNode
}) {
  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_1px_2px_0_rgb(16_24_40/0.04)]"
    >
      <header className="bg-gradient-to-r from-primary to-primary/85 px-5 py-3 text-primary-foreground">
        <h3 className="text-xs font-semibold tracking-[0.08em] uppercase">{title}</h3>
        {description && <p className="mt-0.5 text-xs text-primary-foreground/80">{description}</p>}
      </header>
      <div className="p-5">{children}</div>
    </section>
  )
}
