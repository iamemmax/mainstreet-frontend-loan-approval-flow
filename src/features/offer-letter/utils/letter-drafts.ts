import type { OfferLetter, OfferTemplate } from "../types/offer-letter"

/**
 * The credit admin's edits to an application's offer letters, kept in this browser until the API stores offer
 * letters. Storage can be blocked or cleared, so every read and write is allowed to fail: the letter then starts
 * again from the application.
 */

interface StoredLetters {
  template?: OfferTemplate
  letters?: Partial<Record<OfferTemplate, OfferLetter>>
}

/** The storage key for one application's letters. */
function keyOf(loanId: string): string {
  return `offer-letters:${loanId}`
}

/** What's stored for the application, or nothing. */
function readStored(loanId: string): StoredLetters {
  try {
    const raw = window.localStorage.getItem(keyOf(loanId))
    return raw ? (JSON.parse(raw) as StoredLetters) : {}
  } catch {
    return {}
  }
}

/** Saves the application's letters, quietly doing nothing when storage is unavailable. */
function writeStored(loanId: string, stored: StoredLetters) {
  try {
    window.localStorage.setItem(keyOf(loanId), JSON.stringify(stored))
  } catch {
    // Nothing to do: the letter still works, it just won't be remembered.
  }
}

/** The saved letter in this design, or null when it hasn't been edited here. */
export function loadLetter(loanId: string, template: OfferTemplate): OfferLetter | null {
  return readStored(loanId).letters?.[template] ?? null
}

/** The design last picked for the application, or null. */
export function loadTemplate(loanId: string): OfferTemplate | null {
  return readStored(loanId).template ?? null
}

/** Remembers the design picked. */
export function saveTemplate(loanId: string, template: OfferTemplate) {
  writeStored(loanId, { ...readStored(loanId), template })
}

/** Keeps the edited letter, or forgets it (null) to start again from the application. */
export function saveLetter(loanId: string, template: OfferTemplate, letter: OfferLetter | null) {
  const stored = readStored(loanId)
  const letters = { ...stored.letters }
  if (letter) letters[template] = letter
  else delete letters[template]
  writeStored(loanId, { ...stored, letters })
}
