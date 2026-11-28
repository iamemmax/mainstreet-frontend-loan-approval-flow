import { ApprovalsRow } from "./approvals-row"
import { JoinBand, LandingFooter } from "./closing"
import { FaqSection } from "./faq-section"
import { Hero } from "./hero"
import { HighlightsSection } from "./highlights-section"
import { LandingNav } from "./landing-nav"
import { OffersRow } from "./offers-row"
import { StepsSection } from "./steps-section"

/**
 * The public front door: what the product does, how approvals and offers work, the six steps a loan takes,
 * answers to common questions, and the way in.
 */
export function LandingPage() {
  return (
    // Clipped sideways: pictures that slide in from the edge must never make the page scroll left and right.
    <div className="min-h-svh overflow-x-clip bg-background">
      <LandingNav />
      <main>
        <Hero />
        <HighlightsSection />
        <ApprovalsRow />
        <OffersRow />
        <StepsSection />
        <FaqSection />
        <JoinBand />
      </main>
      <LandingFooter />
    </div>
  )
}
