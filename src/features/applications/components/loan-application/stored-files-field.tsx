"use client"

import { useAutoAnimate } from "@formkit/auto-animate/react"
import { CircleAlert, FileText, Loader2, RotateCw, X } from "lucide-react"
import { useState } from "react"
import { FileDropZone } from "@/components/shared/file-drop-zone"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { UPLOAD_CONTENT_TYPES } from "@/features/api/schemas/uploads/uploads.schema"
import type { StoredFile, UploadPurpose } from "@/features/api/types/uploads/uploads.types"
import { uploadLoanFile } from "@/features/api/uploads/upload-file"
import { errorMessage } from "@/lib/api/errors"
import { cn } from "@/lib/utils"

/** Largest file the form sends. */
const MAX_BYTES = 20 * 1024 * 1024

/** What the picker offers and the hint says, per purpose. */
const PICKER: Record<UploadPurpose, { accept: string; types: string }> = {
  STATEMENT: { accept: ".pdf,application/pdf", types: "PDF" },
  COLLATERAL_DOCUMENT: { accept: ".pdf,.jpg,.jpeg,.png", types: "PDF, JPG or PNG" },
  DOCUMENT: { accept: ".pdf,.jpg,.jpeg,.png", types: "PDF, JPG or PNG" },
  OFFER_TEMPLATE: { accept: ".pdf,.doc,.docx,.jpg,.jpeg,.png", types: "PDF, Word, JPG or PNG" },
}

/** A file still on its way to storage, or one that didn't make it. */
interface PendingUpload {
  id: string
  /** Kept so a failed upload can be sent again. */
  file: File
  progress: number
  error: string | null
  /** False when sending it again won't help, e.g. the wrong type of file. */
  canRetry: boolean
}

/** Why a file can't be sent, or null if it can. */
function fileProblem(file: File, purpose: UploadPurpose): string | null {
  if (!UPLOAD_CONTENT_TYPES[purpose].includes(file.type)) return `${file.name}: ${PICKER[purpose].types} only`
  if (file.size > MAX_BYTES) return `${file.name}: larger than 20 MB`
  return null
}

/** "1.2 MB" or "320 KB". */
function formatSize(bytes: number) {
  return bytes >= 1_048_576 ? `${(bytes / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

interface StoredFilesFieldProps {
  purpose: UploadPurpose
  /** The files already in storage. */
  files: StoredFile[]
  onAdd: (file: StoredFile) => void
  onRemove: (index: number) => void
  /** Pick one file only, e.g. a document's file. */
  single?: boolean
  label: string
}

/** Picks files and sends each straight to storage, listing the stored ones and any still uploading or failed. */
export function StoredFilesField({ purpose, files, onAdd, onRemove, single, label }: StoredFilesFieldProps) {
  const [pending, setPending] = useState<PendingUpload[]>([])
  // Files slide in as they're picked and out as they're removed.
  const [listRef] = useAutoAnimate<HTMLUListElement>()
  const isFull = single && (files.length > 0 || pending.some((upload) => !upload.error))

  const update = (id: string, patch: Partial<PendingUpload>) =>
    setPending((list) => list.map((upload) => (upload.id === id ? { ...upload, ...patch } : upload)))

  /** Sends a listed file to storage; a failure stays in the list with a way to try again. */
  const send = (id: string, file: File) => {
    update(id, { progress: 0, error: null })
    uploadLoanFile(file, purpose, (progress) => update(id, { progress }))
      .then((stored) => {
        onAdd(stored)
        setPending((list) => list.filter((upload) => upload.id !== id))
      })
      .catch((error: unknown) => update(id, { error: `${file.name}: ${errorMessage(error)}`, canRetry: true }))
  }

  const start = (file: File) => {
    const id = `${file.name}-${file.size}-${Date.now()}`
    const problem = fileProblem(file, purpose)
    setPending((list) => [...list, { id, file, progress: 0, error: problem, canRetry: false }])
    if (!problem) send(id, file)
  }

  const dismiss = (id: string) => setPending((list) => list.filter((upload) => upload.id !== id))

  return (
    <div className="space-y-2.5">
      {!isFull && (
        <FileDropZone
          accept={PICKER[purpose].accept}
          label={label}
          hint={`${PICKER[purpose].types}, up to 20 MB${single ? "" : " each"}`}
          onFiles={(picked) => (single ? picked.slice(0, 1) : picked).forEach(start)}
        />
      )}
      <ul ref={listRef} className="space-y-2">
        {files.map((file, index) => (
          <li key={file.key} className="flex items-center gap-3 rounded-lg border px-3 py-2 text-sm">
            <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0 flex-1 truncate">{file.file_name}</span>
            <span className="tabular shrink-0 text-xs text-muted-foreground">{formatSize(file.size)}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${file.file_name}`}
              onClick={() => onRemove(index)}
            >
              <X aria-hidden />
            </Button>
          </li>
        ))}
        {pending.map((upload) => (
          <li key={upload.id} className="space-y-1.5 rounded-lg border px-3 py-2 text-sm">
            <div className="flex items-center gap-3">
              {upload.error ? (
                <CircleAlert className="size-4 shrink-0 text-destructive" aria-hidden />
              ) : (
                <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" aria-hidden />
              )}
              <span className={cn("min-w-0 flex-1", upload.error ? "text-destructive" : "truncate")}>
                {upload.error ?? upload.file.name}
              </span>
              {upload.error && upload.canRetry && (
                <Button type="button" variant="outline" size="sm" onClick={() => send(upload.id, upload.file)}>
                  <RotateCw aria-hidden /> Try again
                </Button>
              )}
              {upload.error && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Dismiss ${upload.file.name}`}
                  onClick={() => dismiss(upload.id)}
                >
                  <X aria-hidden />
                </Button>
              )}
            </div>
            {!upload.error && <Progress value={upload.progress} className="h-1" />}
          </li>
        ))}
      </ul>
    </div>
  )
}
