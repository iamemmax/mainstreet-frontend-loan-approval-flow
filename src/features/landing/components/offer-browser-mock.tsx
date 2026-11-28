import { Check, ShieldCheck } from "lucide-react"
import { BrandMark } from "@/components/shell/app-sidebar"
import { BRAND } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { BrowserFrame } from "./browser-frame"

const FACTS = [
  ["Tenor", "12 months"],
  ["Rate", "3.50% flat a month"],
]

const TERMS = [
  ["Monthly repayment", "₦1,642,000"],
  ["Total repayable", "₦19,705,000"],
  ["Valid until", "26 Nov 2026"],
]

/** The first repayments, then the rest folded into one line. */
const SCHEDULE = [
  ["26 Dec 2026", "₦1,642,000"],
  ["26 Jan 2027", "₦1,642,000"],
  ["+ 10 more", "₦16,421,000"],
]

const STEPS = [
  { label: "Review", done: true },
  { label: "Accept", done: false },
]

/** The two steps the customer goes through, the first done. */
function OfferSteps() {
  return (
    <div className="flex items-center gap-1.5 text-[10px]">
      {STEPS.map((step, index) => (
        <span key={step.label} className="flex items-center gap-1.5">
          {index > 0 && <span className="h-px w-4 bg-border" />}
          <span
            className={cn(
              "flex size-3.5 items-center justify-center rounded-full text-[8.5px] font-semibold",
              step.done ? "bg-success text-white" : "bg-primary text-primary-foreground",
            )}
          >
            {step.done ? <Check className="size-2" strokeWidth={3} /> : index + 1}
          </span>
          <span className={step.done ? "text-muted-foreground" : "font-medium"}>{step.label}</span>
        </span>
      ))}
    </div>
  )
}

/** The customer's offer page in a browser: the amount, the terms, the first repayments and the accept button. Decorative. */
export function OfferBrowserMock() {
  return (
    <BrowserFrame address={`${BRAND.bank_short_name} · Your loan offer`} className="mx-auto w-full max-w-[44rem]">
      <div className="flex items-center justify-between gap-3 border-b bg-card px-5 py-2.5">
        <span className="flex items-center gap-1.5">
          <BrandMark className="h-5" />
          <span className="text-[11px] font-semibold">{BRAND.bank_short_name}</span>
        </span>
        <OfferSteps />
      </div>

      <div className="grid text-left sm:grid-cols-[0.85fr_1.15fr]">
        <div className="relative flex flex-col justify-between overflow-hidden bg-sidebar px-5 py-6 text-white">
          <div className="absolute -top-16 -right-16 size-40 rounded-full bg-primary/40 blur-2xl" />
          <div className="relative">
            <div className="text-[11px] text-white/60">Hello Ngozi, you&apos;ve been offered</div>
            <div className="tabular mt-1 text-[2rem] leading-tight font-semibold tracking-tight">₦18,500,000</div>
            <dl className="mt-4 space-y-1.5 text-[11px]">
              {FACTS.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="text-white/55">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative mt-6 inline-flex items-center gap-1.5 text-[10.5px] text-white/55">
            <ShieldCheck className="size-3 text-brand-accent" /> Secure link · no app needed
          </div>
        </div>

        <div className="space-y-3 px-5 py-4 text-[11.5px]">
          <dl className="space-y-2">
            {TERMS.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 border-b pb-2 last:border-b-0">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="rounded-lg bg-muted/60 px-3 py-2">
            <div className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Repayments</div>
            <ul className="mt-1.5 space-y-1">
              {SCHEDULE.map(([date, amount]) => (
                <li key={date} className="flex justify-between text-[10.5px]">
                  <span className="text-muted-foreground">{date}</span>
                  <span className="tabular font-medium">{amount}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2 text-[10.5px] text-muted-foreground">
            <span className="mt-px flex size-3 shrink-0 items-center justify-center rounded-[3px] bg-primary text-primary-foreground">
              <Check className="size-2" strokeWidth={3} />
            </span>
            I&apos;ve read the terms and agree to the repayments above.
          </div>
          <div className="flex items-center justify-center gap-2 rounded-full bg-primary py-2.5 text-xs font-semibold text-primary-foreground shadow-[0_8px_20px_-8px_var(--primary)]">
            <Check className="size-3.5" /> Accept offer
          </div>
        </div>
      </div>
    </BrowserFrame>
  )
}
