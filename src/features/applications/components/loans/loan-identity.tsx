"use client"

import { CircleAlert, ScanFace } from "lucide-react"
import { useState } from "react"
import { IdentityPhoto } from "../identity/identity-photos"
import { DocumentViewer, type ViewerItem } from "../preview/document-viewer"
import { SheetSection } from "../preview/sheet-ui"

/** The pictures shown while the loans API has no selfie or BVN photo for an application. */
const DEFAULT_SELFIE = "/samples/faces/person-1-selfie.svg"
const DEFAULT_BVN_PHOTO = "/samples/faces/person-1-bvn.svg"

/** The two tiles as the full-screen viewer shows them, captioned as default pictures, not the applicant's photos. */
const VIEWER_ITEMS: ViewerItem[] = [
  { id: "selfie", title: "Selfie", url: DEFAULT_SELFIE, fileName: "selfie.svg" },
  { id: "bvn", title: "BVN photo", url: DEFAULT_BVN_PHOTO, fileName: "bvn-photo.svg" },
].map((item) => ({
  ...item,
  type: "id_card",
  subtitle: "Default picture · no photo on file for this application yet",
  name: "",
  group: "Identity",
  kind: "image",
  badge: "PHOTO",
}))

/**
 * The selfie beside the BVN photo, then what's on file. The loans API doesn't return either photo or a face match
 * yet, so default pictures fill the tiles (they open in the full-screen viewer, captioned as defaults) and the line
 * below says nothing is on file, rather than claiming a match.
 */
export function LoanIdentityPhotos() {
  const [viewing, setViewing] = useState<number | null>(null)
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5">
        <IdentityPhoto url={DEFAULT_SELFIE} label="Selfie" onOpen={() => setViewing(0)} />
        <IdentityPhoto url={DEFAULT_BVN_PHOTO} label="BVN photo" onOpen={() => setViewing(1)} />
      </div>
      <DocumentViewer items={VIEWER_ITEMS} index={viewing} onIndexChange={setViewing} />
      <p className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2.5 text-[13px] font-medium">
        <CircleAlert className="size-4 shrink-0 text-warning" aria-hidden />
        <span className="flex-1">No selfie or BVN photo on file for this application</span>
      </p>
    </div>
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
