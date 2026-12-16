import type { ReactNode } from "react"
import { MoneyText } from "@/components/shared/money-text"
import type {
  AppraisalAssessment,
  AppraisalFigures,
  AppraisalStatus,
} from "@/features/api/types/loans/appraisal-analysis.types"
import { nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { FIGURE_GROUPS, INPUT_GROUPS, type FigureRow, type LineFormat, type RowGroup } from "./appraisal-rows"
import { AnalysisInput } from "./fields"
import { SHEET_HEAD } from "./sheet-section"

/** True for a figure that can be shown: worked out, and a real number (not "NaN" from dividing by nothing). */
function isShowable(value: string | null): value is string {
  return value !== null && Number.isFinite(Number(value))
}

/** Naira from the API as money text, or a dash when it can't be worked out yet. */
export function NairaFigure({ value }: { value: string | null }) {
  if (!isShowable(value)) return <span className="text-muted-foreground">—</span>
  return <MoneyText value={nairaToKobo(Number(value))} />
}

/** A worked-out value in its format, or a dash when it can't be worked out yet. */
function FigureValue({ value, format = "money" }: { value: string | null; format?: LineFormat }) {
  if (format === "money") return <NairaFigure value={value} />
  if (!isShowable(value)) return <span className="text-muted-foreground">—</span>
  const amount = Number(value).toFixed(2)
  return <>{format === "ratio" ? `${amount} : 1` : `${amount}%`}</>
}

/**
 * One sheet: a column of blocks, each a plum heading then its rows. The rows share out any spare height, so the
 * shorter side stretches to end level with the taller one while the headings keep their size.
 */
function Sheet({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full flex-col divide-y divide-border/70 overflow-hidden rounded-xl border border-border/80 text-sm">
      {children}
    </div>
  )
}

/** A block's title in the sheet's plum tint, then its rows. */
function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <div className={cn(SHEET_HEAD, "px-3 py-1.5 text-[11px] font-semibold tracking-[0.06em] uppercase")}>{title}</div>
      {children}
    </>
  )
}

/** One row: the label cell, then the value cell of `valueWidth`. Grows with its sheet, at least 44px tall. */
function SheetRow({
  label,
  value,
  valueWidth,
  className,
  labelClassName,
  valueClassName,
}: {
  label: ReactNode
  value: ReactNode
  valueWidth: string
  className?: string
  labelClassName?: string
  valueClassName?: string
}) {
  return (
    <div className={cn("grid min-h-11 flex-1", valueWidth, className)}>
      <div className={cn("flex min-w-0 items-center px-3 font-medium", labelClassName)}>{label}</div>
      <div className={cn("flex items-center justify-end px-2", valueClassName)}>{value}</div>
    </div>
  )
}

/** The left side: every figure the analyst enters, green as on the CAM. Read-only viewers see the values as text. */
function AppraisalInputs() {
  return (
    <Sheet>
      {INPUT_GROUPS.map((group) => (
        <Group key={group.title} title={group.title}>
          {group.rows.map((row) => (
            <SheetRow
              key={row.name}
              label={row.label}
              valueWidth="grid-cols-[minmax(0,1fr)_42%]"
              labelClassName="bg-success/[0.08]"
              valueClassName="flex-col items-stretch justify-center bg-success/[0.14] [&_input]:bg-card"
              value={
                <AnalysisInput
                  name={row.name}
                  label={row.label}
                  kind={row.input}
                  suffix={row.suffix}
                  className="text-right"
                />
              }
            />
          ))}
        </Group>
      ))}
    </Sheet>
  )
}

/** A credit parameter's result, as a badge of fixed width so the badges line up down the column. */
const PARAMETER_BADGE: Record<AppraisalStatus, { text: string; tone: string }> = {
  WITHIN_LIMIT: { text: "Within", tone: "bg-success/15 text-success" },
  OUTSIDE_LIMIT: { text: "Outside", tone: "bg-destructive/10 text-destructive" },
  NOT_CALCULATED: { text: "N/A", tone: "bg-warning/15 text-warning" },
  NEEDS_FIGURES: { text: "Pending", tone: "bg-muted text-muted-foreground" },
}

/** One worked-out row: totals on amber, the credit parameters with their limit and result. */
function FigureLine({
  row,
  figures,
  status,
}: {
  row: FigureRow
  figures: AppraisalFigures
  status: AppraisalStatus | undefined
}) {
  const badge = status ? PARAMETER_BADGE[status] : null
  const label = (
    <span className="flex w-full items-center justify-between gap-2">
      <span className="min-w-0">
        <span className="block truncate">{row.label}</span>
        {row.limit && <span className="block text-[11px] font-normal text-muted-foreground">{row.limit}</span>}
      </span>
      {badge && (
        <span
          className={cn(
            "w-16 shrink-0 rounded px-1 py-0.5 text-center text-[10px] font-semibold tracking-wide uppercase",
            badge.tone,
          )}
        >
          {badge.text}
        </span>
      )}
    </span>
  )
  return (
    <SheetRow
      label={label}
      value={<FigureValue value={figures[row.key]} format={row.format} />}
      valueWidth="grid-cols-[minmax(0,1fr)_7rem]"
      className={row.isTotal ? "bg-warning/[0.14] font-semibold" : "bg-info/[0.05]"}
      labelClassName={cn(row.isTotal && "font-semibold")}
      valueClassName="px-3 tabular-nums"
    />
  )
}

/** The status the assessment gave a credit parameter; none for other rows or without an assessment. */
function statusOf(row: FigureRow, assessment: AppraisalAssessment | undefined): AppraisalStatus | undefined {
  if (!row.parameter || !assessment) return undefined
  return assessment.parameters.find((parameter) => parameter.parameter === row.parameter)?.status
}

/** The right side: what's worked out, by block, with each credit parameter's result when there's an assessment. */
function FiguresSummary({
  figures,
  assessment,
  groups = FIGURE_GROUPS,
}: {
  figures: AppraisalFigures
  assessment?: AppraisalAssessment
  groups?: RowGroup<FigureRow>[]
}) {
  return (
    <Sheet>
      {groups.map((group) => (
        <Group key={group.title} title={group.title}>
          {group.rows.map((row) => (
            <FigureLine key={row.key} row={row} figures={figures} status={statusOf(row, assessment)} />
          ))}
        </Group>
      ))}
    </Sheet>
  )
}

/** The figures the system worked out from the appraisal, the history, the turnover and the collateral. */
export function AppraisalFiguresList({ figures }: { figures: AppraisalFigures }) {
  return <FiguresSummary figures={figures} />
}

/** What each colour on the appraisal means. */
const LEGEND = [
  { label: "You enter", swatch: "bg-success/30 ring-success/40" },
  { label: "Worked out", swatch: "bg-info/15 ring-info/30" },
  { label: "Total", swatch: "bg-warning/30 ring-warning/40" },
]

/** The colour key above the appraisal. */
function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {LEGEND.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span aria-hidden className={cn("size-2.5 rounded-sm ring-1 ring-inset", item.swatch)} />
          {item.label}
        </li>
      ))}
    </ul>
  )
}

/**
 * The appraisal and parameters: what the analyst enters on the left, the summary worked out from it on the right,
 * updated as they type.
 */
export function AppraisalSection({
  figures,
  assessment,
  isDirty,
}: {
  figures: AppraisalFigures
  assessment: AppraisalAssessment
  isDirty: boolean
}) {
  return (
    <div className="space-y-3">
      <Legend />
      <div className="grid gap-4 @2xl:grid-cols-2">
        <AppraisalInputs />
        <FiguresSummary figures={figures} assessment={assessment} />
      </div>
      {isDirty && (
        <p className="text-xs text-muted-foreground">Updated as you type. Save to store them with the appraisal.</p>
      )}
    </div>
  )
}
