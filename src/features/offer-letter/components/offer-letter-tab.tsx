"use client"

import { useRef, useState } from "react"
import { PenLine, RotateCcw } from "lucide-react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import type { OfferLetter, OfferTemplate } from "../types/offer-letter"
import { offerLetterFrom, withDefaults } from "../utils/letter-defaults"
import { letterFileName } from "../utils/letter-figures"
import { loadLetter, loadTemplate, saveLetter, saveTemplate } from "../utils/letter-drafts"
import { ExportPdfButton } from "./export-pdf-button"
import { LetterCopy } from "./letter-copy"
import { LetterDesk } from "./letter-document"
import { LetterEditorDialog } from "./letter-editor-dialog"
import { LetterPagesPreview } from "./letter-pages-preview"
import { PrintLetterButton } from "./print-letter-button"
import { SaveToApplicationButton } from "./save-to-application-button"
import { SavedOfferLetters } from "./saved-offer-letters"
import { TEMPLATES, TemplatePicker } from "./template-picker"

/** Each design's saved edits, or null where it's still as filled in from the application. */
type EditedLetters = Record<OfferTemplate, OfferLetter | null>

/**
 * The credit admin's offer letter for the application: pick one of the two designs, see it filled in from the
 * application, customise any part of it, save it to the application as a PDF, export or print it. Edits are kept in
 * this browser until then.
 */
export function OfferLetterTab({ loan }: { loan: LoanDetail }) {
  const [today] = useState(() => new Date())
  const [template, setTemplate] = useState<OfferTemplate>(() => loadTemplate(loan.id) ?? "term")
  const [edited, setEdited] = useState<EditedLetters>(() => ({
    term: loadLetter(loan.id, "term"),
    overdraft: loadLetter(loan.id, "overdraft"),
  }))
  const [isEditing, setIsEditing] = useState(false)
  const copyRef = useRef<HTMLDivElement>(null)
  const letter = withDefaults(edited[template], offerLetterFrom(loan, template, today))
  const fileName = letterFileName(letter)
  const templateName = TEMPLATES.find((option) => option.value === template)?.name ?? ""

  const pick = (next: OfferTemplate) => {
    setTemplate(next)
    saveTemplate(loan.id, next)
  }
  const keep = (next: OfferLetter | null) => {
    setEdited((current) => ({ ...current, [template]: next }))
    saveLetter(loan.id, template, next)
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Offer letter</CardTitle>
        <CardDescription>
          Pick a design. It&apos;s filled in from the application; customise anything, then save it to the application,
          export it as a PDF or print it.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <TemplatePicker value={template} onChange={pick} />

        <div className="flex flex-wrap items-center gap-2">
          <ExportPdfButton letterRef={copyRef} fileName={fileName} />
          <SaveToApplicationButton
            loanId={loan.id}
            letterRef={copyRef}
            fileName={fileName}
            description={`${templateName} offer letter`}
          />
          <Button type="button" variant="outline" onClick={() => setIsEditing(true)}>
            <PenLine aria-hidden /> Customise
          </Button>
          <PrintLetterButton letterRef={copyRef} fileName={fileName} />
          {edited[template] && (
            <ConfirmDialog
              title="Start this letter again?"
              description="Your changes to it are dropped, and it's filled in from the application again."
              confirmLabel="Start again"
              tone="destructive"
              onConfirm={() => {
                keep(null)
                toast.success("Offer letter filled in from the application again")
              }}
              trigger={
                <Button type="button" variant="ghost" className="text-muted-foreground">
                  <RotateCcw aria-hidden /> Start again
                </Button>
              }
            />
          )}
          <span className="ml-auto text-xs text-muted-foreground">
            {edited[template] ? "Customised · saved on this device" : "As filled in from the application"}
          </span>
        </div>

        <SavedOfferLetters loanId={loan.id} />

        <LetterDesk>
          <LetterPagesPreview template={template} letter={letter} copyRef={copyRef} />
        </LetterDesk>
        <LetterCopy ref={copyRef} template={template} letter={letter} />
      </CardContent>

      {isEditing && (
        <LetterEditorDialog
          template={template}
          templateName={templateName}
          letter={letter}
          onSave={(next) => {
            keep(next)
            toast.success("Offer letter saved")
          }}
          onClose={() => setIsEditing(false)}
        />
      )}
    </Card>
  )
}
