"use client"

import { useState, type RefObject } from "react"
import { FileUp } from "lucide-react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { useAddOfferTemplates } from "@/features/api/loans/add-offer-templates"
import { uploadLoanFile } from "@/features/api/uploads/upload-file"
import { letterPdfFile } from "../utils/letter-pdf"

interface SaveToApplicationButtonProps {
  loanId: string
  letterRef: RefObject<HTMLDivElement | null>
  fileName: string
  /** Kept with the file, e.g. "Term loan offer letter". */
  description: string
}

/**
 * Keeps the letter on the application as a PDF, so everyone working on it can open the offer that was made. The
 * API can't remove one afterwards, so it asks first.
 */
export function SaveToApplicationButton({ loanId, letterRef, fileName, description }: SaveToApplicationButtonProps) {
  const { mutateAsync: addOfferTemplates } = useAddOfferTemplates()
  const [progress, setProgress] = useState<number | null>(null)

  // A failed upload says why in the dialog; a refused save shows in the app's error window as well.
  const save = async () => {
    const letter = letterRef.current?.querySelector("article")
    if (!letter) throw new Error("The letter isn't ready yet. Try again.")
    setProgress(0)
    try {
      const file = await letterPdfFile(letter, fileName)
      const stored = await uploadLoanFile(file, "OFFER_TEMPLATE", setProgress)
      await addOfferTemplates({ loanId, offer_templates: [{ description, file: stored }] })
      toast.success("Offer letter saved to the application", { description: fileName })
    } finally {
      setProgress(null)
    }
  }

  return (
    <ConfirmDialog
      title="Save this letter to the application?"
      description={
        <>
          It&apos;s kept as <span className="font-medium text-foreground">{fileName}</span>, and everyone working on the
          application can open it. A saved letter can&apos;t be removed; save it again after any change.
        </>
      }
      confirmLabel={progress === null ? "Save to application" : `Saving… ${progress}%`}
      onConfirm={save}
      trigger={
        <Button type="button" variant="outline">
          <FileUp aria-hidden /> Save to application
        </Button>
      }
    />
  )
}
