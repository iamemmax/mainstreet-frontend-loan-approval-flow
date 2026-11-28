import type { CSSProperties, ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Keys per row on the drawn keyboard; the last row is the spacebar row, built separately. */
const KEY_ROWS = [14, 14, 13, 12]
const KEY = "h-full rounded-[2px] bg-zinc-800 shadow-[0_1px_0_rgb(255_255_255/0.08)_inset]"

/**
 * The deck lies flat and tilts back from the hinge. Tilting it shrinks what you see but not the room it takes, so
 * the negative bottom margin (a share of the width, like its height) gives that room back.
 */
const DECK_STYLE: CSSProperties = {
  transform: "rotateX(70deg)",
  transformOrigin: "top center",
  marginBottom: "-34%",
}

/** The keyboard: four rows of keys, then a row with the spacebar between the modifier keys. */
function Keyboard() {
  return (
    <div className="flex h-full flex-col gap-[3%]">
      {KEY_ROWS.map((count, row) => (
        <div key={row} className="flex flex-1 gap-[0.7%]">
          {Array.from({ length: count }, (_, key) => (
            <span key={key} className={cn(KEY, "flex-1")} />
          ))}
        </div>
      ))}
      <div className="flex flex-1 gap-[0.7%]">
        <span className={cn(KEY, "flex-1")} />
        <span className={cn(KEY, "flex-1")} />
        <span className={cn(KEY, "flex-[1.3]")} />
        <span className={cn(KEY, "flex-[6]")} />
        <span className={cn(KEY, "flex-[1.3]")} />
        <span className={cn(KEY, "flex-1")} />
        <span className={cn(KEY, "flex-[1.5]")} />
      </div>
    </div>
  )
}

/**
 * A laptop around a picture of a screen: the lid with its bezel, camera and a faint glare, standing on the keyboard
 * deck, which is drawn in perspective with its keys and trackpad. Decorative, so it's hidden from screen readers.
 */
export function LaptopFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div aria-hidden className={cn("relative [perspective:2600px]", className)}>
      {/* The lid: a thin silver rim around a black bezel, a touch deeper at the bottom. */}
      <div className="relative z-10 mx-[7%] rounded-t-[1.2rem] rounded-b-sm bg-gradient-to-b from-zinc-300 to-zinc-500 p-[2px] shadow-[0_30px_60px_-30px_rgb(40_10_40/0.55)]">
        <div className="relative rounded-t-[1.1rem] rounded-b-[3px] bg-zinc-950 px-[1.6%] pt-[2.6%] pb-[2%]">
          <span className="absolute top-[1%] left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-zinc-800 ring-1 ring-zinc-700" />
          <div className="relative overflow-hidden rounded-[4px] bg-card">
            {children}
            {/* Light catching the glass, from the top left. */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.14)_0%,rgb(255_255_255/0.04)_28%,transparent_42%)]" />
          </div>
        </div>
      </div>

      {/* The keyboard deck, tilted back from the hinge. */}
      <div style={DECK_STYLE} className="relative mx-[7%]">
        <div className="relative aspect-[16/9] rounded-b-[1.4rem] bg-gradient-to-b from-zinc-200 via-zinc-300 to-zinc-400 px-[5%] pt-[4%] pb-[3%] shadow-[0_2px_0_#71717a,0_30px_40px_-10px_rgb(40_10_40/0.35)]">
          {/* The hinge along the back edge. */}
          <span className="absolute inset-x-[10%] top-0 h-[3%] rounded-b-md bg-gradient-to-b from-zinc-600 to-zinc-400" />
          <div className="h-[52%] rounded-md bg-zinc-900/90 p-[1.2%]">
            <Keyboard />
          </div>
          <div className="mx-auto mt-[4%] h-[34%] w-[40%] rounded-md bg-zinc-300 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]" />
        </div>
      </div>
    </div>
  )
}
