import { Lock } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** The three window dots, in the order a desktop browser shows them. */
const DOTS = ["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"]

/**
 * A desktop browser window around a picture of a screen: the window dots, an address bar with a padlock, then the
 * page. Decorative, so it's hidden from screen readers.
 */
export function BrowserFrame({
  address,
  bare = false,
  children,
  className,
}: {
  /** What the address bar shows, e.g. "app · Loan Applications". */
  address: string
  /** Inside another frame (e.g. a laptop screen): no rounded corners, outline or shadow of its own. */
  bare?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "overflow-hidden bg-card",
        !bare && "rounded-2xl shadow-[0_50px_100px_-40px_rgb(40_10_40/0.55)] ring-1 ring-foreground/10",
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b bg-muted/70 px-4 py-2.5">
        <div className="flex gap-1.5">
          {DOTS.map((dot) => (
            <span key={dot} className={cn("size-2.5 rounded-full", dot)} />
          ))}
        </div>
        <div className="mx-auto flex h-6 w-full max-w-[18rem] items-center justify-center gap-1.5 truncate rounded-md bg-card px-3 text-[10px] text-muted-foreground ring-1 ring-foreground/5">
          <Lock className="size-2.5 shrink-0" />
          <span className="truncate">{address}</span>
        </div>
        {/* Balances the dots, so the address bar sits in the middle. */}
        <span className="w-[2.625rem]" />
      </div>
      {children}
    </div>
  )
}
