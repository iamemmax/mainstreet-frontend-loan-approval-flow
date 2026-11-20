"use client"

import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { BrandMark } from "@/components/shell/app-sidebar"
import { BRAND } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { useEntryLink } from "../hooks/use-entry-link"
import { NAV_LINKS } from "./landing-nav"
import { Reveal } from "./reveal"
import { Accent, Container, PILL_LINK } from "./section"

/** The tiles floating round the closing band: a team's initials, where it sits, and its lean. */
const TEAM_TILES = [
  { initials: "RO", role: "Relationship officer", className: "left-[6%] top-10 -rotate-12" },
  { initials: "CA", role: "Credit analyst", className: "right-[7%] top-8 rotate-12" },
  { initials: "VO", role: "Verification", className: "left-[14%] bottom-10 rotate-6" },
  { initials: "FN", role: "Finance", className: "right-[13%] bottom-12 -rotate-6" },
]

/** The last invitation in, on a grey band with the teams' tiles floating round it. */
export function JoinBand() {
  const entry = useEntryLink()
  return (
    <section className="relative isolate overflow-hidden bg-muted/60 py-24 sm:py-28">
      {TEAM_TILES.map((tile) => (
        <span
          key={tile.initials}
          aria-hidden
          title={tile.role}
          className={cn(
            "absolute hidden size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/25 to-brand-accent/40 text-sm font-semibold text-primary shadow-[0_16px_32px_-16px_rgb(40_10_40/0.4)] motion-safe:animate-float md:flex",
            tile.className,
          )}
        >
          {tile.initials}
        </span>
      ))}
      <Container>
        <Reveal className="mx-auto max-w-xl text-center">
          <p className="text-xs font-medium text-muted-foreground">For the lending teams at {BRAND.bank_name}</p>
          <h2 className="mt-3 text-[1.625rem] leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
            Bring every team onto <Accent>one</Accent> record
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm sm:text-[15px] leading-relaxed text-pretty text-muted-foreground">
            Sign in with your staff account to pick up where your team left off.
          </p>
          <Link href={entry.href} className={cn(PILL_LINK, "mt-8")}>
            {entry.label}
            <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-0.5" aria-hidden />
          </Link>
        </Reveal>
      </Container>
    </section>
  )
}

/** The footer: a dark full-width band with the brand, the page's links, a note for customers and the legal line. */
export function LandingFooter() {
  const entry = useEntryLink()
  const year = new Date().getFullYear()
  return (
    <footer className="bg-gradient-to-b from-sidebar to-[color-mix(in_oklch,var(--color-sidebar)_80%,var(--color-primary))] text-white">
      <Container className="py-16">
        <div>
          <div className="grid gap-10 md:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))]">
            <div className="max-w-xs">
              <div className="flex items-center gap-2.5">
                <BrandMark className="h-8" />
                <span className="leading-tight">
                  <span className="block text-sm font-semibold">{BRAND.bank_short_name}</span>
                  <span className="block text-[11px] text-white/55">{BRAND.product_name}</span>
                </span>
              </div>
              <p className="mt-5 text-[13px] leading-relaxed text-pretty text-white/60">
                The workspace {BRAND.bank_name} uses to take Retail and SME loans from application to finance.
              </p>
            </div>
            <FooterColumn title="Product">
              {NAV_LINKS.map((link) => (
                <a key={link.href} href={link.href} className="transition-colors hover:text-white">
                  {link.label}
                </a>
              ))}
            </FooterColumn>
            <FooterColumn title="Staff">
              <Link href={entry.href} className="transition-colors hover:text-white">
                {entry.label}
              </Link>
              <span>Access and roles: your system administrator</span>
            </FooterColumn>
            <FooterColumn title="Customers">
              <span>Received a loan offer? Open the secure link in your SMS or email to review and accept it.</span>
            </FooterColumn>
          </div>
          <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-[11px] text-white/45 sm:flex-row sm:justify-between">
            <span>
              © {year} {BRAND.bank_legal_name}
            </span>
            <span>Built by {BRAND.vendor}</span>
          </div>
        </div>
      </Container>
    </footer>
  )
}

/** One column of footer links under its title. */
function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[13px] font-semibold">{title}</div>
      <div className="mt-4 flex flex-col gap-2.5 text-[13px] text-white/60">{children}</div>
    </div>
  )
}
