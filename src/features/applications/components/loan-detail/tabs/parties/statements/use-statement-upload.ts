"use client"

import { useState } from "react"
import { toast } from "sonner"
import { useAddLoanStatements } from "@/features/api/loans/add-loan-statements"
import { useRemoveLoanStatements } from "@/features/api/loans/remove-loan-statements"
import { UPLOAD_CONTENT_TYPES } from "@/features/api/schemas/uploads/uploads.schema"
import { uploadLoanFile } from "@/features/api/uploads/upload-file"
import { errorMessage } from "@/lib/api/errors"

/** Largest statement the app sends. */
const MAX_BYTES = 20 * 1024 * 1024

/** A statement on its way: which file, how far along, and which statement it replaces, if any. */
export interface StatementUpload {
  fileName: string
  /** 0–100 while sending to storage; null once it's being added to the application. */
  progress: number | null
  replacesId: string | null
}

/** Why a file can't be a statement, or null if it can. */
function statementProblem(file: File): string | null {
  if (!UPLOAD_CONTENT_TYPES.STATEMENT.includes(file.type))
    return `${file.name} isn't a PDF. Upload the PDF the bank issued.`
  if (file.size > MAX_BYTES) return `${file.name} is larger than 20 MB.`
  return null
}

/** What the upload needs to know about the application's statements now. */
interface StatementSlots {
  loanId: string
  activeCount: number
  maxCount: number
}

/**
 * Adds a statement, or replaces one: uploads the file, adds it to the application, then removes the one it replaces.
 * When the application already has the most statements it can, the old one goes first to make room.
 */
export function useStatementUpload({ loanId, activeCount, maxCount }: StatementSlots) {
  const [upload, setUpload] = useState<StatementUpload | null>(null)
  const add = useAddLoanStatements()
  const remove = useRemoveLoanStatements()

  const start = async (file: File, replacesId: string | null = null) => {
    const problem = statementProblem(file)
    if (problem) {
      toast.error(problem)
      return
    }
    setUpload({ fileName: file.name, progress: 0, replacesId })
    // Upload failures are shown here; the API's own errors already show in the error modal.
    let isSaving = false
    try {
      const stored = await uploadLoanFile(file, "STATEMENT", (progress) =>
        setUpload((current) => (current ? { ...current, progress } : current)),
      )
      setUpload((current) => (current ? { ...current, progress: null } : current))
      isSaving = true
      const removeFirst = replacesId !== null && activeCount >= maxCount
      if (removeFirst) await remove.mutateAsync({ id: loanId, statementIds: [replacesId] })
      await add.mutateAsync({ id: loanId, statements: [{ file: stored }] })
      if (replacesId !== null && !removeFirst) await remove.mutateAsync({ id: loanId, statementIds: [replacesId] })
      toast.success(replacesId ? "Statement replaced. Reading it now." : "Statement added. Reading it now.")
    } catch (error) {
      if (!isSaving) toast.error(errorMessage(error))
    } finally {
      setUpload(null)
    }
  }

  return { upload, start }
}
