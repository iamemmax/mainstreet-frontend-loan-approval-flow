"use client"

import { BadgeCheck, Briefcase, Calculator, FileSignature, Gavel, Landmark, type LucideIcon } from "lucide-react"
import { BRAND } from "@/lib/brand"
import { Reveal } from "./reveal"
import { Accent, Container, ICON_POP, SectionHeading } from "./section"

const STEPS: { title: string; body: string; team: string; icon: LucideIcon }[] = [
  {
    title: "Capture",
    body: "The current account fills in the customer. Guarantors are found by BVN, and statements are read.",
    team: "Relationship officer",
    icon: Briefcase,
  },
  {
    title: "Verify",
    body: "Identity, bureau and screening checks run together, with anything unusual set aside for review.",
    team: "Verification",
    icon: BadgeCheck,
  },
  {
    title: "Review",
    body: "The branch manager or team lead, then head retail or head SME, check the file before it goes to credit.",
    team: "Branch heads",
    icon: FileSignature,
  },
  {
    title: "Assess",
    body: "Affordability against the policy limit, a scored risk rating, and the analyst's recommendation.",
    team: "Credit analyst",
    icon: Calculator,
  },
  {
    title: "Approve",
    body: "Routed by amount to the right authority, up through the MCC levels to a final approval, with a deadline at every stage.",
    team: "Approvers",
    icon: Gavel,
  },
  {
    title: "Disburse",
    body: "Approved loans reach the credit admin complete, with every document and decision attached, ready to pay out.",
    team: "Credit admin",
    icon: Landmark,
  },
]

/** The six steps a loan takes, as numbered cards, each ending on the team that owns it. */
export function StepsSection() {
  return (
    <section id="steps" className="scroll-mt-16 bg-gradient-to-b from-primary/8 to-primary/3 py-20 sm:py-28">
      <Container>
        <SectionHeading
          center
          title={
            <>
              How a loan moves through <Accent>{BRAND.product_name}</Accent>
            </>
          }
          body="Six steps on one record. Whoever holds the file knows what's next."
        />
        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <Reveal
                delay={(i % 3) * 90}
                className="flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-[0_12px_32px_-24px_rgb(40_10_40/0.3)]"
              >
                <div className="flex-1 p-6">
                  <span
                    className={`tabular flex size-9 items-center justify-center rounded-full border text-xs font-medium ${ICON_POP}`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-5 text-sm font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-pretty text-muted-foreground">{step.body}</p>
                </div>
                <StepOwner team={step.team} icon={step.icon} />
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}

/** The grey foot of a step card: the team that owns the step. */
function StepOwner({ team, icon: Icon }: { team: string; icon: LucideIcon }) {
  return (
    <div className="flex items-center justify-center bg-muted/70 px-6 py-6">
      <span className="inline-flex items-center gap-2 rounded-full bg-card px-3.5 py-2 text-xs font-medium shadow-xs ring-1 ring-foreground/5">
        <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-3.5" aria-hidden />
        </span>
        {team}
      </span>
    </div>
  )
}
