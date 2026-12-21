"use client"

import { Eye, FileSignature, FileText, Landmark, ShieldCheck, type LucideIcon } from "lucide-react"
import { useState } from "react"
import { useOfferTemplates } from "@/features/api/loans/list-offer-templates"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import type { LoanOfferTemplate } from "@/features/api/types/loans/offer-templates.types"
import type { FileOut, StoredFile } from "@/features/api/types/uploads/uploads.types"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { fileBadge, type FileKind } from "../../../../utils/documents"
import { Section } from "../../../detail/ui"
import { DocumentViewer, type ViewerItem } from "../../../preview/document-viewer"
import { nameOf, ownerName } from "../../format"

/** "1.2 MB" or "320 KB". */
function formatSize(bytes: number) {
  return bytes >= 1_048_576 ? `${(bytes / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

/** "statement.pdf · 1.2 MB". */
function fileLine(file: StoredFile) {
  return `${file.file_name} · ${formatSize(file.size)}`
}

/**
 * One file in a list, laid out like the workflow page's: a tinted icon, a title and a line about it. The API
 * gives no link to open files yet, so there's no View button.
 */
function FileItem({
  icon: Icon,
  tile,
  title,
  subtitle,
  aside,
}: {
  icon: LucideIcon
  tile: string
  title: string
  subtitle: string
  aside?: React.ReactNode
}) {
  return (
    <li className="flex items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-6">
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", tile)}>
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold [overflow-wrap:anywhere]">{title}</div>
        <div className="truncate text-xs text-muted-foreground">{subtitle}</div>
      </div>
      {aside}
    </li>
  )
}

/** One file on the application, wherever it was attached. */
interface ApplicationFile {
  key: string
  title: string
  /** What it belongs to, e.g. "Statement of account" or "Collateral · Toyota Camry 2018 · Borrower". */
  belongsTo: string
  file: FileOut
  icon: LucideIcon
  tile: string
  /** The viewer's row it sits in. */
  group: "Documents" | "Statements" | "Collateral" | "Offer letters"
}

/** The offer letters the credit admin saved on the application, kept apart from its other files by the API. */
function offerLetterFiles(templates: LoanOfferTemplate[]): ApplicationFile[] {
  return templates.map((template) => ({
    key: template.id,
    title: template.description || template.file.file_name,
    belongsTo: "Offer letter",
    file: template.file,
    icon: FileSignature,
    tile: "bg-primary/[0.08] text-primary",
    group: "Offer letters",
  }))
}

/** Every file on the application: supporting documents, then statements, then each collateral item's files. */
function filesOf(loan: LoanDetail): ApplicationFile[] {
  const files: ApplicationFile[] = []
  for (const document of loan.documents) {
    files.push({
      key: document.id,
      title: document.description,
      belongsTo: `Supporting document · ${ownerName(document, loan.guarantors)}`,
      file: document.file,
      icon: FileText,
      tile: "bg-success/10 text-success",
      group: "Documents",
    })
  }
  for (const statement of loan.statements) {
    files.push({
      key: statement.id,
      title: statement.file.file_name,
      belongsTo: "Statement of account",
      file: statement.file,
      icon: Landmark,
      tile: "bg-primary/[0.08] text-primary",
      group: "Statements",
    })
  }
  for (const collateral of loan.collaterals) {
    for (const file of collateral.documents) {
      files.push({
        key: `${collateral.id}-${file.key}`,
        title: file.file_name,
        belongsTo: `Collateral · ${collateral.name} · ${ownerName(collateral, loan.guarantors)}`,
        file,
        icon: ShieldCheck,
        tile: "bg-warning/10 text-warning",
        group: "Collateral",
      })
    }
  }
  return files
}

/** What the viewer shows a file as, from the type the API sent (Cloudinary ids have no extension to go on). */
function kindOf(contentType: string): FileKind {
  if (contentType === "application/pdf") return "pdf"
  return contentType.startsWith("image/") ? "image" : "other"
}

/** "statement.pdf · 1.2 MB", or just the size when the title is already the file name. */
function detailLine(item: ApplicationFile) {
  return item.title === item.file.file_name ? formatSize(item.file.size) : fileLine(item.file)
}

/** Each file as the full-screen viewer takes it: the real file when the API sent a link to it. */
function viewerItems(files: ApplicationFile[], applicantName: string): ViewerItem[] {
  return files.map((item) => ({
    id: item.key,
    type: item.group === "Statements" ? "bank_statement" : "other",
    title: item.title,
    subtitle: `${item.belongsTo} · ${detailLine(item)}`,
    name: applicantName,
    group: item.group,
    url: item.file.url ?? null,
    fileName: item.file.file_name,
    kind: kindOf(item.file.content_type),
    badge: fileBadge(item.file.file_name),
    unavailableReason: "It's stored privately, and the server hasn't sent a link to open it yet.",
  }))
}

/**
 * Every file on the application in one list (supporting documents, statements, collateral papers and saved offer
 * letters), each with what
 * it belongs to and a View button that opens the full-screen viewer, like the workflow page's.
 */
export function Documents({ loan }: { loan: LoanDetail }) {
  // Offer letters load on their own; the list shows the application's files without waiting for them.
  const { data: offerTemplates } = useOfferTemplates(loan.id)
  const files = [...filesOf(loan), ...offerLetterFiles(offerTemplates ?? [])]
  const [viewing, setViewing] = useState<number | null>(null)
  return (
    <Section
      title="Documents"
      description={
        files.length ? `${files.length} file${files.length === 1 ? "" : "s"} on this application` : "No files uploaded"
      }
      flush={files.length > 0}
    >
      {files.length > 0 && (
        <ul className="divide-y">
          {files.map((item, index) => (
            <FileItem
              key={item.key}
              icon={item.icon}
              tile={item.tile}
              title={item.title}
              subtitle={`${item.belongsTo} · ${detailLine(item)}`}
              aside={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 rounded-lg bg-primary/[0.07] px-3 text-primary hover:bg-primary/[0.12] hover:text-primary"
                  onClick={() => setViewing(index)}
                >
                  <Eye aria-hidden /> View
                </Button>
              }
            />
          ))}
        </ul>
      )}
      <DocumentViewer
        items={viewerItems(files, nameOf(loan.loan_applicant))}
        index={viewing}
        onIndexChange={setViewing}
      />
    </Section>
  )
}
