import { TONE_BADGE, TONE_DOT, type Tone } from "@/components/shared/tone"
import { cn } from "@/lib/utils"

/** The colours products take, in turn. Products have no colour in the API, so each keeps one picked from its code. */
const PRODUCT_TONES: Tone[] = ["success", "info", "warning", "accent"]

/** The same product always gets the same colour. */
function toneFor(code: string): Tone {
  let sum = 0
  for (const character of code) sum += character.charCodeAt(0)
  return PRODUCT_TONES[sum % PRODUCT_TONES.length]
}

/** A loan product's name as a small coloured pill with a dot, as in the applications list. */
export function ProductPill({ name, code, className }: { name: string; code: string; className?: string }) {
  const tone = toneFor(code)
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        TONE_BADGE[tone],
        className,
      )}
    >
      <span aria-hidden className={cn("size-1 rounded-full", TONE_DOT[tone])} />
      {name}
    </span>
  )
}
