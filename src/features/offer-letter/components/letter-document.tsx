import type { OfferLetter, OfferTemplate } from "../types/offer-letter"
import { ClassicLetter } from "./letters/classic-letter"
import { ProvisionalLetter } from "./letters/provisional-letter"

/** The letter in the design picked. */
export function LetterDocument({ template, letter }: { template: OfferTemplate; letter: OfferLetter }) {
  if (template === "overdraft") return <ProvisionalLetter letter={letter} />
  return <ClassicLetter letter={letter} />
}

/** The grey desk a letter sits on while it's previewed on screen. */
export function LetterDesk({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl bg-muted/70 p-3 sm:p-6 dark:bg-muted/40">{children}</div>
}
