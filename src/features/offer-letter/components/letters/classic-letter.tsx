import type { OfferLetter } from "../../types/offer-letter"
import { letterFigures } from "../../utils/letter-figures"
import {
  AcceptanceBlock,
  BankSignatures,
  PAPER_COLOURS,
  PartTitle,
  WatermarkLayer,
  ScheduleTable,
} from "./letter-parts"
import { DirectorsFooter, Letterhead } from "./letterhead"

/** One row of the terms ledger: the label in a tinted column, the term beside it in capitals, as the bank writes them. */
function TermRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr className="border-b border-[var(--rule)] break-inside-avoid last:border-b-0">
      <th
        scope="row"
        className="w-[38%] bg-[var(--plum-wash)] px-3 py-1.5 text-left align-top text-[10px] font-semibold tracking-[0.08em] text-[var(--plum-deep)] uppercase"
      >
        {label}
      </th>
      <td className="px-3 py-1.5 align-top text-[11.5px] font-medium uppercase">{children}</td>
    </tr>
  )
}

/**
 * The classic term loan letter: a formal serif letter on the bank's headed paper, its terms set out as a ledger,
 * then the charges, securities, conditions, the repayment schedule and the signatures.
 */
export function ClassicLetter({ letter }: { letter: OfferLetter }) {
  const figures = letterFigures(letter)
  const allTerms: [string, string][] = [
    ["Lender", "Mainstreet Microfinance Bank"],
    ["Borrower", `${letter.borrowerName} (The Applicant)`],
    ["Loan product", letter.loanProduct],
    ["Facility type", letter.facilityType],
    ["Purpose", letter.purpose],
    ["Amount", figures.amount],
    ["Tenor", figures.tenor],
    ["Expiry date", figures.expiry],
    ["Source of repayment", letter.sourceOfRepayment],
    ["Repayment pattern", letter.repaymentPattern],
    ["Interest rate", figures.interest],
    ["Total interest", figures.totalInterest],
    ["Amount payable", figures.amountPayable],
  ]
  // A term left blank, such as no loan product, is left off the letter.
  const terms = allTerms.filter(([, value]) => value.trim() !== "")

  return (
    <article
      style={PAPER_COLOURS}
      className="relative mx-auto w-full max-w-[52rem] bg-white font-serif text-[var(--ink)] shadow-[0_1px_3px_rgb(0_0_0/0.08),0_12px_40px_-12px_rgb(40_10_40/0.25)] print:max-w-none print:shadow-none"
    >
      <div className="px-8 pt-8 pb-8 sm:px-12">
        <Letterhead />

        <div className="mt-6 flex flex-wrap items-start justify-between gap-4 text-[12px] leading-relaxed">
          <address className="not-italic">
            <div className="font-bold">
              {letter.borrowerName}
              {letter.borrowerBvn && ` (${letter.borrowerBvn})`}
            </div>
            {letter.contactLine && <div className="font-semibold">{letter.contactLine}</div>}
            {figures.addressLines.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </address>
          <div className="text-right">
            <div className="font-semibold">{figures.date}</div>
            {letter.reference && (
              <div className="font-sans text-[10px] text-[var(--ink-soft)] tabular-nums">Ref: {letter.reference}</div>
            )}
          </div>
        </div>

        <p className="mt-6 text-[12px]">Dear Sir/Madam,</p>
        <h2 className="mt-3 text-center text-[14px] font-bold tracking-wide text-[var(--plum-deep)] uppercase underline decoration-[var(--gold)] decoration-2 underline-offset-[6px]">
          {figures.heading}
        </h2>
        <p className="mt-4 text-justify text-[12px] leading-relaxed">{figures.intro}</p>

        <table className="mt-5 w-full overflow-hidden border border-[var(--rule)] font-sans">
          <tbody>
            {terms.map(([label, value]) => (
              <TermRow key={label} label={label}>
                {value}
              </TermRow>
            ))}
          </tbody>
        </table>

        {figures.fees.length > 0 && (
          <section className="mt-6 break-inside-avoid font-sans">
            <PartTitle>Fees and charges</PartTitle>
            <div className="grid grid-cols-1 border-t border-[var(--rule)] sm:grid-cols-2 sm:gap-x-8 print:grid-cols-2 print:gap-x-8">
              {figures.fees.map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-[var(--rule)] py-1.5 text-[11px]"
                >
                  <span className="text-[var(--ink-soft)]">{label}</span>
                  <span className="text-right font-semibold tabular-nums">{value}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {figures.securities.length > 0 && (
          <section className="mt-6 break-inside-avoid">
            <PartTitle className="font-sans">Securities</PartTitle>
            <ol className="list-decimal space-y-1 pl-5 text-[12px] leading-relaxed marker:font-bold marker:text-[var(--plum)]">
              {figures.securities.map((security) => (
                <li key={security}>{security}</li>
              ))}
            </ol>
          </section>
        )}

        <section className="mt-6 space-y-3 text-justify text-[11.5px] leading-relaxed">
          {figures.clauses.map((clause) => (
            <p key={clause}>{clause}</p>
          ))}
        </section>

        {figures.conditions.length > 0 && (
          <section className="mt-6 break-inside-avoid rounded-sm border-l-[3px] border-[var(--gold)] bg-[var(--plum-wash)] px-4 py-3">
            <PartTitle className="font-sans">Conditions precedent to drawdown</PartTitle>
            <ol className="list-decimal space-y-0.5 pl-5 text-[12px] marker:font-bold marker:text-[var(--plum)]">
              {figures.conditions.map((condition) => (
                <li key={condition}>{condition}</li>
              ))}
            </ol>
          </section>
        )}

        {figures.schedule.length > 0 && (
          // Kept on one page with its title; a schedule too long for a page still breaks between rows.
          <section className="mt-7 break-inside-avoid font-sans">
            <PartTitle>Repayment schedule</PartTitle>
            <ScheduleTable figures={figures} />
          </section>
        )}

        <p className="mt-7 text-[12px] leading-relaxed">{letter.closing}</p>
        <p className="mt-2 text-[12px]">Thank you,</p>
        <div className="mt-4 font-sans">
          <BankSignatures bankName={figures.bankName} signatories={letter.signatories} />
        </div>
        <AcceptanceBlock stamp={letter.stamp} className="mt-8 font-sans" />
        <DirectorsFooter className="mt-10" />
      </div>
      <WatermarkLayer watermark={letter.watermark} />
    </article>
  )
}
