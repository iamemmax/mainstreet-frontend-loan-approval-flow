"use client"

import type { Ref } from "react"
import { createPortal } from "react-dom"
import type { OfferLetter, OfferTemplate } from "../types/offer-letter"
import { LetterDocument } from "./letter-document"

/** The letter alone, outside the app and off screen at A4 width: what its pages, the PDF and printing are drawn from. */
export function LetterCopy({
  template,
  letter,
  ref,
}: {
  template: OfferTemplate
  letter: OfferLetter
  ref: Ref<HTMLDivElement>
}) {
  if (typeof document === "undefined") return null
  return createPortal(
    <div ref={ref} aria-hidden className="offer-letter-copy">
      <LetterDocument template={template} letter={letter} />
    </div>,
    document.body,
  )
}
