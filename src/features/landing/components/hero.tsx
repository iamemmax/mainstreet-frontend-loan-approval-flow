"use client"

import { ArrowRight, BadgeCheck, CircleCheck } from "lucide-react"
import Link from "next/link"
import { Stagger, StaggerItem } from "@/components/shared/motion"
import { BRAND } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { useEntryLink } from "../hooks/use-entry-link"
import { CreditScoreCard } from "./floating-card"
import { FloatingChip } from "./floating-chip"
import { HeroDesktop } from "./hero-desktop"
import { Reveal } from "./reveal"
import { Accent, Container, PILL_LINK } from "./section"

/** The teams that share the record, as an overlapping row of initials, each in its own tint. */
const TEAMS = [
  { initials: "RO", tone: "bg-primary/20 text-primary" },
  { initials: "VO", tone: "bg-brand-accent/60 text-sidebar" },
  { initials: "CA", tone: "bg-primary text-primary-foreground" },
  { initials: "AP", tone: "bg-sidebar text-white" },
]

/**
 * The opening, washed in plum behind the top bar: the headline and the way in on the left, an officer's desk
 * in a browser window on the right, with the approval and a credit score floating over it.
 */
export function Hero() {
  const entry = useEntryLink()

  return (
    <section className="relative isolate -mt-16 overflow-hidden bg-gradient-to-b from-primary/20 via-primary/8 to-background pt-28 pb-16 sm:pt-32 lg:flex lg:min-h-[min(100svh,58rem)] lg:items-center lg:pt-24 lg:pb-12">
      {/* A soft plum glow behind the window, so the wash doesn't read as one flat band. */}
      <div
        aria-hidden
        className="absolute top-0 -right-48 -z-10 size-[44rem] rounded-full bg-primary/15 blur-3xl motion-safe:animate-drift"
      />
      <Container>
        <div className="grid items-center gap-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12">
          {/* Each line arrives a beat after the last: badge, headline, text, buttons, teams. */}
          <Stagger gap={0.1}>
            <StaggerItem>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-[11px] font-medium text-muted-foreground shadow-xs sm:text-xs">
                <BadgeCheck className="size-3.5 text-primary" aria-hidden />
                Retail and SME lending · {BRAND.bank_short_name}
              </span>
            </StaggerItem>
            <StaggerItem>
              <h1 className="mt-6 max-w-[38rem] text-[2.125rem] leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05] xl:text-[3.75rem]">
                The workspace that takes every loan to a <Accent>decision</Accent>
              </h1>
            </StaggerItem>
            <StaggerItem>
              <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-pretty text-muted-foreground sm:text-lg">
                Officers, verification, credit, approvers and finance on one shared record. Each team works its own
                step, and no file waits unseen.
              </p>
            </StaggerItem>
            <StaggerItem>
              <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
                <Link href={entry.href} className={cn(PILL_LINK, "justify-center sm:h-12 sm:px-7 sm:text-[15px]")}>
                  {entry.label}
                  <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-0.5" aria-hidden />
                </Link>
                <a
                  href="#steps"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-card px-6 text-sm font-medium shadow-xs ring-1 ring-foreground/8 transition-colors hover:bg-muted sm:h-12 sm:px-7 sm:text-[15px]"
                >
                  See how it works
                </a>
              </div>
            </StaggerItem>
            <StaggerItem>
              <TeamsRow />
            </StaggerItem>
          </Stagger>

          <Reveal delay={200} from="right" className="relative flex min-w-0 justify-center lg:justify-end">
            <div className="relative w-full max-w-[50rem]">
              {/* A pale disc behind the window gives it something to stand on. */}
              <div
                aria-hidden
                className="absolute top-1/2 left-1/2 -z-10 size-[22rem] -translate-1/2 rounded-full bg-card/60 ring-1 ring-primary/10 sm:size-[34rem]"
              />
              <HeroDesktop className="w-full" />
              <FloatingChip
                icon={CircleCheck}
                label="Loan approved!"
                tilt="right"
                delay={0.8}
                className="absolute -top-6 right-2 hidden sm:flex"
              />
              <CreditScoreCard delay={1.05} className="absolute bottom-[22%] -left-4 hidden sm:block xl:-left-14" />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}

/** The overlapping initials and a line about who works here. */
function TeamsRow() {
  return (
    <div className="mt-8 flex items-center gap-3">
      <div aria-hidden className="flex -space-x-1.5">
        {TEAMS.map((team) => (
          <span
            key={team.initials}
            className={cn(
              "flex size-9 items-center justify-center rounded-full text-[10px] font-semibold ring-[3px] ring-card",
              team.tone,
            )}
          >
            {team.initials}
          </span>
        ))}
      </div>
      <span className="text-xs leading-snug text-muted-foreground">
        Six teams,
        <br />
        one shared record
      </span>
    </div>
  )
}
