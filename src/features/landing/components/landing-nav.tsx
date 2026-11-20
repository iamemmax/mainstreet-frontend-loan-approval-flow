"use client"

import { m } from "motion/react"
import { EASE_OUT } from "@/components/shared/motion"
import Link from "next/link"
import { useEffect, useState } from "react"
import { BrandMark } from "@/components/shell/app-sidebar"
import { BRAND } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { useEntryLink } from "../hooks/use-entry-link"
import { Container } from "./section"

export const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#offers", label: "Offers" },
  { href: "#steps", label: "How it works" },
  { href: "#faq", label: "Questions" },
]

/** The bar across the top: the brand, the page's sections and the way in. Clear over the hero, frosted once the page scrolls. */
export function LandingNav() {
  const entry = useEntryLink()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <m.header
      // Drops in as the page opens.
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color] duration-300",
        scrolled ? "border-border/70 bg-background/85 backdrop-blur-xl" : "border-transparent bg-transparent",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark className="h-8" />
          <span className="leading-tight">
            <span className="block text-sm font-semibold">{BRAND.bank_short_name}</span>
            <span className="block text-[11px] text-muted-foreground">{BRAND.product_name}</span>
          </span>
        </Link>
        <nav aria-label="Sections" className="hidden items-center gap-8 text-[13px] font-medium md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="text-foreground/75 transition-colors hover:text-primary">
              {link.label}
            </a>
          ))}
        </nav>
        <Link
          href={entry.href}
          className="inline-flex h-9 items-center rounded-full bg-primary px-5 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none"
        >
          {entry.label}
        </Link>
      </Container>
    </m.header>
  )
}
