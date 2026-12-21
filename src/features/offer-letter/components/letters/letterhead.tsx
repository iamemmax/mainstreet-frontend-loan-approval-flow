import { Fragment } from "react"
import MainStreetLogo from "@/app/icons/Logo"
import { cn } from "@/lib/utils"
import { LETTERHEAD } from "../../utils/letterhead"

/**
 * The bank's letterhead, as on its headed paper: the name and RC number over a rule with the logo to the right,
 * then the head office on the left and the contacts on the right.
 */
export function Letterhead({ className }: { className?: string }) {
  return (
    <header className={cn("font-serif text-[var(--ink)]", className)}>
      <div className="flex items-end justify-between gap-4">
        <h1 className="pb-1 text-[17px] leading-none tracking-[0.02em] text-[var(--plum-deep)] sm:text-[19px]">
          {LETTERHEAD.bank_name}{" "}
          <span className="align-baseline font-sans text-[9px] tracking-normal text-[var(--ink)]">
            {LETTERHEAD.rc_number}
          </span>
        </h1>
        <div className="flex shrink-0 flex-col items-center">
          <MainStreetLogo aria-hidden className="h-11 w-auto" />
          <div className="mt-0.5 text-[12.5px] leading-none font-bold">
            Mainstreet <span className="text-[8px] font-semibold text-[var(--ink-soft)]">MFB</span>
          </div>
        </div>
      </div>
      <div className="mt-1 h-[1.5px] bg-[var(--ink)]" />
      <div className="mt-1.5 flex justify-between gap-4 text-[9.5px] leading-snug">
        <address className="not-italic">
          <div>Corporate Head Office:</div>
          {LETTERHEAD.head_office.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </address>
        <div className="text-right">
          <div>{LETTERHEAD.email}</div>
          <div>{LETTERHEAD.website}</div>
          <div>Tel: {LETTERHEAD.phone}</div>
        </div>
      </div>
    </header>
  )
}

/**
 * The board of directors, as across the foot of the bank's headed paper. On screen it closes the letter; the
 * printed and exported pages lift it (`data-page-footer`) to the foot of the first page.
 */
export function DirectorsFooter({ className }: { className?: string }) {
  return (
    <footer data-page-footer className={cn("break-inside-avoid font-serif text-[var(--ink)]", className)}>
      <div className="h-[1.5px] bg-[var(--plum-deep)]" />
      <p className="mx-auto mt-1.5 max-w-[42rem] text-center text-[9px] leading-snug">
        DIRECTORS:{" "}
        {LETTERHEAD.directors.map((director, index) => (
          <Fragment key={director.name}>
            {index > 0 && ", "}
            {director.name} - <i>{director.role}</i>
          </Fragment>
        ))}
      </p>
    </footer>
  )
}
