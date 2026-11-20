"use client"

import { Rocket, ShieldCheck, UsersRound, type LucideIcon } from "lucide-react"
import { Reveal } from "./reveal"
import { Accent, Container, ICON_POP, SectionHeading } from "./section"

const HIGHLIGHTS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Rocket,
    title: "Fast intake",
    body: "The current account fills in the customer, and statements are read as they're uploaded.",
  },
  {
    icon: ShieldCheck,
    title: "Controls built in",
    body: "Maker-checker, PIN-signed actions and a full audit trail on every application.",
  },
  {
    icon: UsersRound,
    title: "A desk for every team",
    body: "Each role sees its own queue and actions, so nobody works another team's step.",
  },
]

/** Three cards on what the product gives the bank, under a centred heading. */
export function HighlightsSection() {
  return (
    <section id="features" className="scroll-mt-16 py-20 sm:py-28">
      <Container>
        <SectionHeading
          center
          title={
            <>
              Stay in control of every loan with <Accent>one</Accent> record
            </>
          }
          body="From the first form to the money reaching the customer."
        />
        <ul className="mt-12 grid gap-5 sm:grid-cols-3">
          {HIGHLIGHTS.map(({ icon: Icon, title, body }, i) => (
            <li key={title}>
              <Reveal
                delay={i * 90}
                className="h-full rounded-3xl border bg-card px-6 py-8 text-center transition-shadow hover:shadow-[0_20px_44px_-24px_rgb(40_10_40/0.3)]"
              >
                <span
                  className={`mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/8 text-primary ${ICON_POP}`}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-base font-medium sm:text-lg">{title}</h3>
                <p className="mx-auto mt-2 max-w-60 text-[13px] leading-relaxed text-pretty text-muted-foreground">
                  {body}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
