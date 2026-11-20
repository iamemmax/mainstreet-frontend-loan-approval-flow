"use client"

import { Stagger, StaggerItem } from "@/components/shared/motion"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { cn } from "@/lib/utils"
import { useEntryLink } from "../hooks/use-entry-link"
import { Reveal } from "./reveal"
import { Accent, Container, PILL_LINK, SectionHeading } from "./section"

const QUESTIONS = [
  {
    question: "Who can see an application?",
    answer:
      "The officer who owns it, the team working its current step, and the people who have already worked on it. Management and audit can see the whole book. Identity numbers stay masked until someone reveals them, and every reveal is recorded.",
  },
  {
    question: "Can anyone approve their own application?",
    answer:
      "No. The person who captured a loan can never decide on it, and each approval stage is a different person. An attempt to do so is blocked and flagged on the file.",
  },
  {
    question: "What happens if an approval runs late?",
    answer:
      "Every stage has a deadline. The approver is reminded as it gets close, and if it passes the loan moves up to the next authority so it doesn't stall.",
  },
  {
    question: "How does a customer accept an offer?",
    answer:
      "They receive a secure link by SMS and email. It shows the terms and lets them accept in a tap, with no app or account needed. Only the latest offer's link works.",
  },
  {
    question: "Which checks run during verification?",
    answer:
      "BVN, NIN and phone, CAC for businesses, employer and bank statement analysis, the credit bureaus, PEP and sanctions screening, and the bank's own blacklist.",
  },
  {
    question: "Who do I contact for access?",
    answer:
      "Your system administrator sets up staff accounts and roles. If you can't sign in, or need a different role, ask them directly.",
  },
]

/** The questions people ask before they start: the heading on the left, the answers on the right. */
export function FaqSection() {
  const entry = useEntryLink()

  return (
    <section id="faq" className="scroll-mt-16 bg-card py-20 sm:py-28">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
        <SectionHeading
          title={
            <>
              Frequently asked <Accent>questions</Accent>
            </>
          }
          body="Short answers to what staff ask most. Your administrator can help with anything else."
        />
        <Reveal>
          <Accordion type="single" collapsible defaultValue={QUESTIONS[0].question} className="border-t">
            {/* The questions arrive one after another. */}
            <Stagger>
              {QUESTIONS.map((item) => (
                <StaggerItem key={item.question}>
                  <AccordionItem value={item.question}>
                    <AccordionTrigger className="py-5 text-left text-sm font-medium hover:no-underline">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-[13px] leading-relaxed text-pretty text-muted-foreground">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                </StaggerItem>
              ))}
            </Stagger>
          </Accordion>
          <Link href={entry.href} className={cn(PILL_LINK, "mt-8 h-10 px-5 text-[13px]")}>
            {entry.label}
            <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-0.5" aria-hidden />
          </Link>
        </Reveal>
      </Container>
    </section>
  )
}
