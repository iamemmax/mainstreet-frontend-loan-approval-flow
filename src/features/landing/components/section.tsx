import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Reveal } from "./reveal"

/** The page's width and side gutters, shared by every section. */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[88rem] px-4 sm:px-6 lg:px-8", className)}>{children}</div>
}

/** The one word of a heading set in the brand colour. */
export function Accent({ children }: { children: ReactNode }) {
  return <span className="text-primary">{children}</span>
}

/** A section's bold heading, with its accent word, and one line underneath. */
export function SectionHeading({
  title,
  body,
  center,
  className,
}: {
  title: ReactNode
  body?: string
  center?: boolean
  className?: string
}) {
  return (
    <Reveal className={cn("max-w-xl", center && "mx-auto text-center", className)}>
      <h2 className="text-[1.625rem] leading-tight font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {body && <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground sm:text-[15px]">{body}</p>}
    </Reveal>
  )
}

/** For an icon inside a Reveal: it pops in once the card around it has arrived. */
export const ICON_POP =
  "transition-[scale,opacity] delay-200 duration-500 ease-out motion-safe:group-data-[shown=false]:scale-50 motion-safe:group-data-[shown=false]:opacity-0"

/** The rounded brand-coloured button style, for links that act as the page's main calls to action. */
export const PILL_LINK =
  "group/cta inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-[0_10px_24px_-12px_color-mix(in_oklch,var(--color-primary)_80%,transparent)] transition-[translate,background-color] hover:-translate-y-px hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none"
