"use client"

import type { RefObject } from "react"
import type { OfferLetter, OfferTemplate } from "../types/offer-letter"
import { useLetterPages } from "../hooks/use-letter-pages"
import { LetterDocument } from "./letter-document"

interface LetterPagesPreviewProps {
  template: OfferTemplate
  letter: OfferLetter
  /** The off-screen copy the pages are drawn from. */
  copyRef: RefObject<HTMLDivElement | null>
}

/**
 * The letter as the A4 pages it prints and exports as, letterhead and footer on the first page and the watermark on
 * each. While the pages are drawn, or if they can't be, the letter shows as one long sheet instead.
 */
export function LetterPagesPreview({ template, letter, copyRef }: LetterPagesPreviewProps) {
  const { pages } = useLetterPages(copyRef, `${template}:${JSON.stringify(letter)}`)
  if (!pages || pages.length === 0) return <LetterDocument template={template} letter={letter} />
  return (
    <div className="mx-auto max-w-[52rem] space-y-5">
      {pages.map((page, index) => (
        <figure key={index} className="space-y-1.5">
          {/* A page drawn in the browser as a data URL, so next/image has nothing to optimise. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={page}
            alt={`Page ${index + 1} of the offer letter`}
            className="aspect-[210/297] w-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.08),0_12px_40px_-12px_rgb(40_10_40/0.25)]"
          />
          <figcaption className="text-center text-xs text-muted-foreground tabular-nums">
            Page {index + 1} of {pages.length}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
