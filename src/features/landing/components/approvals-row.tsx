"use client"

import { BellRing, ChevronsUp, CircleCheck, Scale, Timer, type LucideIcon } from "lucide-react"
import { RoutingMock } from "./feature-mocks"
import { FloatingChip } from "./floating-chip"
import { Reveal } from "./reveal"
import { Accent, Container, ICON_POP, SectionHeading } from "./section"

const POINTS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Scale,
    title: "Routed by amount",
    body: "Small loans go to a credit manager and large ones to committee, automatically.",
  },
  {
    icon: ChevronsUp,
    title: "Committee levels, one decision each",
    body: "Each MCC level recommends it up or gives the final approval; the largest go on to BCC.",
  },
  {
    icon: BellRing,
    title: "Reminders and escalation",
    body: "Approvers are reminded before a deadline, and a missed one moves the loan up.",
  },
]

/** Approvals: the text and its three points on the left, the decisions queue on the right. */
export function ApprovalsRow() {
  return (
    <section className="bg-card py-20 sm:py-28">
      <Container className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading
            title={
              <>
                The right decision, made in <Accent>hours</Accent>
              </>
            }
            body="Each loan reaches the authority that can decide it, and every stage runs to a deadline."
          />
          <ul className="mt-8 space-y-6">
            {POINTS.map(({ icon: Icon, title, body }, i) => (
              <li key={title}>
                <Reveal delay={i * 80} from="left" className="flex gap-4">
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary ${ICON_POP}`}
                  >
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold">{title}</h3>
                    <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-pretty text-muted-foreground">
                      {body}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        <Reveal delay={150} from="right" className="relative">
          <div className="rounded-4xl bg-gradient-to-br from-primary/14 to-primary/4 p-6 sm:p-10">
            <RoutingMock />
          </div>
          <FloatingChip
            icon={CircleCheck}
            label="Approved at"
            value="Credit Manager"
            tilt="left"
            delay={0.6}
            className="absolute -top-5 -left-2 sm:-left-8"
          />
          <FloatingChip
            icon={Timer}
            label="Next deadline"
            value="In 50 minutes"
            tilt="right"
            delay={0.85}
            className="absolute -right-2 -bottom-6 sm:-right-6"
          />
        </Reveal>
      </Container>
    </section>
  )
}
