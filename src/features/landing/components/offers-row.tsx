"use client"

import { ArrowRight, Check, CircleCheck, Link2 } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { useEntryLink } from "../hooks/use-entry-link"
import { OfferBrowserMock } from "./offer-browser-mock"
import { FloatingChip } from "./floating-chip"
import { Reveal } from "./reveal"
import { Accent, Container, PILL_LINK, SectionHeading } from "./section"

const CHECKLIST = [
  "A secure link by SMS and email, with no app or account needed",
  "Every offer has its own number, and only the latest link works",
  "The terms in plain figures: repayment, rate and total",
  "The customer's acceptance lands straight back on the file",
  "Accepted loans reach finance complete and ready to disburse",
]

/** Offers: the customer's offer page on the left, what happens on the right, and the way in. */
export function OffersRow() {
  const entry = useEntryLink()

  return (
    <section id="offers" className="scroll-mt-16 py-20 sm:py-28">
      <Container className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
        <Reveal from="left" className="relative lg:order-1">
          <div className="flex justify-center rounded-4xl bg-gradient-to-br from-muted to-primary/8 px-3 py-10 sm:px-6">
            <OfferBrowserMock />
          </div>
          <FloatingChip
            icon={Link2}
            label="Offer link sent"
            value="OFR-2611-00071"
            tilt="right"
            delay={0.6}
            className="absolute top-10 -right-2 sm:-right-6"
          />
          <FloatingChip
            icon={CircleCheck}
            label="Accepted"
            value="₦18,500,000"
            tilt="left"
            delay={0.85}
            className="absolute -bottom-5 -left-2 sm:-left-8"
          />
        </Reveal>

        <div className="lg:order-2">
          <SectionHeading
            title={
              <>
                Offers customers accept <Accent>from any device</Accent>
              </>
            }
            body="Once a loan is approved, the officer sends the offer. The customer reads the terms and accepts in a tap."
          />
          <ul className="mt-7 space-y-3.5">
            {CHECKLIST.map((item, i) => (
              <li key={item}>
                <Reveal delay={i * 60} from="right" className="flex gap-3 text-[13px] leading-relaxed">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden />
                  {item}
                </Reveal>
              </li>
            ))}
          </ul>
          <Link href={entry.href} className={cn(PILL_LINK, "mt-9")}>
            {entry.label}
            <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </Container>
    </section>
  )
}
