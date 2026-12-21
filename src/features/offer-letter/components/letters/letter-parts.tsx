import type { CSSProperties, ReactNode } from "react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { OfferSignatory, OfferWatermark } from "../../types/offer-letter"
import type { LetterFigures } from "../../utils/letter-figures"
import { money } from "../../utils/letter-figures"
import { watermarkPageUrl, watermarkStyle } from "../../utils/letter-watermark"

/**
 * A letter is printed paper, so it keeps its own colours in light and dark mode alike: near-black ink on white,
 * with the brand's plum and a gold accent.
 */
export const PAPER_COLOURS = {
  "--ink": "#231a24",
  "--ink-soft": "#6b5d6a",
  "--plum": "#6e1d63",
  "--plum-deep": "#4a1243",
  "--plum-wash": "#f7eff5",
  "--gold": "#b8913a",
  "--rule": "#e7dde5",
  printColorAdjust: "exact",
  WebkitPrintColorAdjust: "exact",
} as CSSProperties

/** A small capitalised heading for one part of the letter. */
export function PartTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h3
      className={cn(
        "mb-2 break-after-avoid text-[10px] font-bold tracking-[0.16em] text-[var(--plum)] uppercase",
        className,
      )}
    >
      {children}
    </h3>
  )
}

/** The term loan's repayment schedule, with its totals. */
export function ScheduleTable({ figures, className }: { figures: LetterFigures; className?: string }) {
  if (figures.schedule.length === 0) return null
  const totals = figures.scheduleTotals
  return (
    <table className={cn("w-full border-collapse text-[11px] tabular-nums", className)}>
      <thead>
        <tr className="bg-[var(--plum)] text-left text-white">
          {["S/N", "Due date", "Principal", "Interest", "Total"].map((heading, index) => (
            <th key={heading} className={cn("px-2.5 py-1.5 font-semibold", index > 1 && "text-right")}>
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {figures.schedule.map((row) => (
          <tr key={row.number} className="border-b border-[var(--rule)] break-inside-avoid even:bg-[var(--plum-wash)]">
            <td className="px-2.5 py-1.5">{row.number}</td>
            <td className="px-2.5 py-1.5">{format(row.dueDate, "dd-MMM-yy")}</td>
            <td className="px-2.5 py-1.5 text-right">{money(row.principal)}</td>
            <td className="px-2.5 py-1.5 text-right">{money(row.interest)}</td>
            <td className="px-2.5 py-1.5 text-right font-medium">{money(row.total)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t-2 border-[var(--plum)] font-bold">
          <td className="px-2.5 py-1.5" colSpan={2}>
            Total
          </td>
          <td className="px-2.5 py-1.5 text-right">{money(totals.principal)}</td>
          <td className="px-2.5 py-1.5 text-right">{money(totals.interest)}</td>
          <td className="px-2.5 py-1.5 text-right">{money(totals.total)}</td>
        </tr>
      </tfoot>
    </table>
  )
}

/** A line to sign on, with what goes on it underneath. */
function SignLine({ label }: { label: string }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="h-9 border-b border-dashed border-[var(--ink-soft)]" />
      <div className="mt-1 text-[9.5px] font-semibold tracking-[0.12em] text-[var(--ink-soft)] uppercase">{label}</div>
    </div>
  )
}

/** One signatory: their signature above the line (when signed), their name and title below it. */
function SignatoryLine({ signatory }: { signatory: OfferSignatory }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="flex h-14 items-end">
        {signatory.signature && (
          // A data URL drawn or uploaded in the browser, so next/image has nothing to optimise.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={signatory.signature}
            alt={signatory.name ? `${signatory.name}'s signature` : "Signature"}
            className="max-h-14 max-w-[75%] object-contain object-[left_bottom]"
          />
        )}
      </div>
      <div className="border-b border-dashed border-[var(--ink-soft)]" />
      {signatory.name && <div className="mt-1.5 text-[11.5px] font-semibold">{signatory.name}</div>}
      <div className="mt-0.5 text-[9.5px] font-semibold tracking-[0.12em] text-[var(--ink-soft)] uppercase">
        {signatory.title || "Authorised signatory"}
      </div>
    </div>
  )
}

/**
 * The watermark in the middle of the first page, drawn over the letter faintly enough to read through. The parent must be
 * positioned (`relative`).
 */
export function WatermarkLayer({ watermark }: { watermark: OfferWatermark }) {
  const style = watermarkStyle(watermark)
  if (!style) return null
  // The printed pages draw the mark themselves, centred on the first page, from `data-watermark`.
  return (
    <div
      aria-hidden
      data-watermark={watermarkPageUrl(watermark)}
      style={style}
      className="pointer-events-none absolute inset-0 z-10 select-none"
    />
  )
}

/** The bank's authorised signatories, each signed electronically or left to sign by hand. */
export function BankSignatures({ bankName, signatories }: { bankName: string; signatories: OfferSignatory[] }) {
  return (
    <div className="break-inside-avoid">
      <p className="text-[11.5px]">Yours faithfully,</p>
      <p className="mt-0.5 text-[11.5px] font-semibold">For: {bankName}</p>
      <div className="mt-2 flex gap-10">
        {signatories.map((signatory, index) => (
          <SignatoryLine key={index} signatory={signatory} />
        ))}
      </div>
    </div>
  )
}

/** The instruction to sign across the stamp, in the stamp box or under the bank's stamp. */
const STAMP_NOTE = "Sign across a ₦50 stamp"

/**
 * The stamp box: the bank's stamp with the instruction under it, so the borrower knows to sign across it, or a
 * dashed box with the instruction when there's no stamp.
 */
function StampBox({ stamp }: { stamp: string }) {
  if (stamp) {
    return (
      <div className="flex w-24 shrink-0 flex-col items-center gap-1">
        <div className="flex size-24 items-center justify-center">
          {/* A data URL uploaded in the browser, so next/image has nothing to optimise. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={stamp}
            alt="Bank stamp"
            className="max-h-full max-w-full -rotate-[8deg] object-contain opacity-90 mix-blend-multiply"
          />
        </div>
        <div className="text-center text-[8.5px] leading-tight font-semibold text-[var(--gold)] uppercase">
          {STAMP_NOTE}
        </div>
      </div>
    )
  }
  return (
    <div className="flex size-20 shrink-0 items-center justify-center rounded-sm border-2 border-dashed border-[var(--gold)] p-1 text-center text-[8.5px] leading-tight font-semibold text-[var(--gold)] uppercase">
      {STAMP_NOTE}
    </div>
  )
}

/** Where the borrower accepts the terms and a witness signs, beside the bank's stamp or the box for a ₦50 stamp. */
export function AcceptanceBlock({ stamp, className }: { stamp: string; className?: string }) {
  return (
    <section className={cn("break-inside-avoid rounded-md border border-[var(--rule)] p-4", className)}>
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1 space-y-4">
          <PartTitle className="mb-0">Terms accepted by me</PartTitle>
          <div className="flex gap-4">
            <SignLine label="Name" />
            <SignLine label="Signature" />
            <div className="w-24">
              <SignLine label="Date" />
            </div>
          </div>
          <PartTitle className="mb-0">Witnessed by</PartTitle>
          <div className="flex gap-4">
            <SignLine label="Name" />
            <SignLine label="Signature" />
            <div className="w-24">
              <SignLine label="Date" />
            </div>
          </div>
        </div>
        <StampBox stamp={stamp} />
      </div>
    </section>
  )
}
