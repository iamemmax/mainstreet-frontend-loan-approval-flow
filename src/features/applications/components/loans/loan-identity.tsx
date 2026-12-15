"use client"

import { ImageOff, ScanFace } from "lucide-react"
import { SheetSection } from "../preview/sheet-ui"

/** The two photos the identity check compares. */
const PHOTOS = ["Selfie", "BVN photo"] as const

/**
 * The selfie and the BVN photo. The loans API doesn't return either photo or a face match yet, so each shows as not
 * on file rather than a stand-in picture.
 */
export function LoanIdentityPhotos() {
  return (
    <ul className="grid grid-cols-2 gap-2.5">
      {PHOTOS.map((label) => (
        <li key={label} className="flex items-center gap-2.5 rounded-xl border border-dashed px-3 py-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
            <ImageOff className="size-4" aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium">{label}</span>
            <span className="block truncate text-xs text-muted-foreground">Not on file</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

/** The identity check as a card in the quick-look sheet, laid out like the workflow sheet's. */
export function LoanIdentityCheck() {
  return (
    <SheetSection icon={ScanFace} title="Identity check">
      <LoanIdentityPhotos />
    </SheetSection>
  )
}
