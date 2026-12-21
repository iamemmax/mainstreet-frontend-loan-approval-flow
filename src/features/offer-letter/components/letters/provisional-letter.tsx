import type { OfferLetter } from "../../types/offer-letter"
import { letterFigures } from "../../utils/letter-figures"
import { AcceptanceBlock, BankSignatures, PAPER_COLOURS, PartTitle, WatermarkLayer } from "./letter-parts"
import { DirectorsFooter, Letterhead } from "./letterhead"

/** One headline figure in the row of tiles under the heading. */
function FactTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[var(--rule)] bg-white px-3 py-2.5">
      <div className="text-[9px] font-bold tracking-[0.14em] text-[var(--ink-soft)] uppercase">{label}</div>
      <div className="mt-1 text-[13px] leading-tight font-bold text-[var(--plum-deep)]">{value || "—"}</div>
    </div>
  )
}

/**
 * The provisional overdraft letter: a modern layout with a plum rail down the side, the amount up front, the key
 * figures as tiles, the terms and charges as lists, and the securities ticked off.
 */
export function ProvisionalLetter({ letter }: { letter: OfferLetter }) {
  const figures = letterFigures(letter)
  const allTerms: [string, string][] = [
    ["Lender", "Mainstreet Microfinance Bank"],
    ["Borrower", `${letter.borrowerName} (The Applicant)`],
    ["Loan product", letter.loanProduct],
    ["Facility type", letter.facilityType],
    ["Purpose", letter.purpose],
    ["Source of repayment", letter.sourceOfRepayment],
    ["Repayment pattern", letter.repaymentPattern],
    ["Interest rate", figures.interest],
    ["Amount payable", letter.amountPayableNote],
  ]
  // A term left blank, such as no loan product, is left off the letter.
  const terms = allTerms.filter(([, value]) => value.trim() !== "")

  return (
    <article
      style={PAPER_COLOURS}
      className="relative mx-auto grid w-full max-w-[52rem] grid-cols-[2.75rem_minmax(0,1fr)] overflow-hidden bg-white font-sans text-[var(--ink)] shadow-[0_1px_3px_rgb(0_0_0/0.08),0_12px_40px_-12px_rgb(40_10_40/0.25)] sm:grid-cols-[3.5rem_minmax(0,1fr)] print:max-w-none print:shadow-none"
    >
      {/* A plain plum band down the side; printed pages run it edge to edge (`data-page-rail`). */}
      <aside aria-hidden data-page-rail className="bg-[var(--plum)]" />

      <div className="px-6 pt-7 pb-8 sm:px-10">
        <Letterhead />
        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold">{figures.date}</div>
            {letter.reference && (
              <div className="mt-1 inline-block rounded-full bg-[var(--plum-wash)] px-2 py-0.5 text-[9.5px] font-semibold text-[var(--plum)] tabular-nums">
                Ref {letter.reference}
              </div>
            )}
          </div>
          <span className="rotate-[-6deg] rounded-md border-2 border-[var(--gold)] px-3 py-1 text-[11px] font-black tracking-[0.22em] text-[var(--gold)] uppercase">
            Provisional
          </span>
        </div>

        <address className="mt-6 rounded-lg bg-[var(--plum-wash)] px-4 py-3 text-[12px] leading-relaxed not-italic">
          <div className="text-[9px] font-bold tracking-[0.16em] text-[var(--plum)] uppercase">Addressed to</div>
          <div className="mt-1 font-bold">
            {letter.borrowerName}
            {letter.borrowerBvn && ` (${letter.borrowerBvn})`}
          </div>
          {letter.contactLine && <div className="font-semibold">{letter.contactLine}</div>}
          {figures.addressLines.map((line) => (
            <div key={line} className="text-[var(--ink-soft)]">
              {line}
            </div>
          ))}
        </address>

        <p className="mt-6 text-[12px]">Dear Sir/Madam,</p>
        <h2 className="mt-2 text-[17px] leading-snug font-extrabold tracking-tight text-[var(--plum-deep)] uppercase">
          {figures.heading}
        </h2>
        <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-soft)]">{figures.intro}</p>

        <div className="mt-5 grid grid-cols-2 gap-2 break-inside-avoid sm:grid-cols-4 print:grid-cols-4">
          <FactTile label="Amount" value={figures.amount} />
          <FactTile label="Tenor" value={figures.tenor} />
          <FactTile label="Interest" value={`${Number(letter.interestRate) || 0}% monthly`} />
          <FactTile label="Expires" value={figures.expiry} />
        </div>

        <section className="mt-6 break-inside-avoid">
          <PartTitle>Terms</PartTitle>
          <dl className="divide-y divide-dotted divide-[var(--rule)] border-y border-[var(--rule)]">
            {terms.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[9.5rem_minmax(0,1fr)] gap-3 py-1.5 text-[11.5px]">
                <dt className="text-[var(--ink-soft)]">{label}</dt>
                <dd className="font-semibold uppercase">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {figures.fees.length > 0 && (
          <section className="mt-6 break-inside-avoid">
            <PartTitle>Fees and charges</PartTitle>
            <ul className="overflow-hidden rounded-lg border border-[var(--rule)]">
              {figures.fees.map(([label, value]) => (
                <li
                  key={label}
                  className="flex justify-between gap-4 px-3 py-1.5 text-[11px] odd:bg-[var(--plum-wash)]"
                >
                  <span>{label}</span>
                  <span className="text-right font-semibold tabular-nums">{value}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {figures.securities.length > 0 && (
          <section className="mt-6 break-inside-avoid">
            <PartTitle>Securities</PartTitle>
            <ul className="space-y-1.5 text-[11.5px] leading-snug">
              {figures.securities.map((security) => (
                <li key={security} className="flex items-start gap-2">
                  <span
                    aria-hidden
                    className="mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-[3px] bg-[var(--plum)] text-[8px] font-black text-white"
                  >
                    ✓
                  </span>
                  {security}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-6 space-y-2.5 text-[11px] leading-relaxed text-[var(--ink)]">
          <PartTitle>Terms and conditions</PartTitle>
          {figures.clauses.map((clause) => (
            <p key={clause}>{clause}</p>
          ))}
        </section>

        {figures.conditions.length > 0 && (
          <section className="mt-6 break-inside-avoid">
            <PartTitle>Before drawdown</PartTitle>
            <ol className="grid gap-2 sm:grid-cols-2 print:grid-cols-2">
              {figures.conditions.map((condition, index) => (
                <li key={condition} className="flex items-start gap-2 text-[11.5px]">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--gold)] text-[10px] font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="pt-0.5">{condition}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <p className="mt-7 text-[12px] leading-relaxed">{letter.closing}</p>
        <p className="mt-2 text-[12px]">Thank you,</p>
        <div className="mt-4">
          <BankSignatures bankName={figures.bankName} signatories={letter.signatories} />
        </div>
        <AcceptanceBlock stamp={letter.stamp} className="mt-8 bg-white" />
        <DirectorsFooter className="mt-10" />
      </div>
      <WatermarkLayer watermark={letter.watermark} />
    </article>
  )
}
