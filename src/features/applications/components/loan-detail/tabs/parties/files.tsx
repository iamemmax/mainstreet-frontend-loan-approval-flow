"use client"

import { ExternalLink, FileText, Landmark, ShieldCheck, type LucideIcon } from "lucide-react"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Tone } from "@/components/shared/tone"
import type { LoanDetail, Statement } from "@/features/api/types/loans/loans.types"
import type { FileOut, StoredFile } from "@/features/api/types/uploads/uploads.types"
import { formatDate } from "@/lib/format/date"
import { cn } from "@/lib/utils"
import { Section } from "../../../detail/ui"
import { ownerName } from "../../format"

/** The badge colour for how far reading a statement got. */
export const STATEMENT_TONE: Record<Statement["status"], Tone> = {
  PENDING: "neutral",
  PROCESSING: "info",
  COMPLETED: "success",
  FAILED: "danger",
}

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
    <li className="flex items-center gap-4 px-6 py-3.5">
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", tile)}>
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold">{title}</div>
        <div className="truncate text-xs text-muted-foreground">{subtitle}</div>
      </div>
      {aside}
    </li>
  )
}

/** The statements of account, with how far reading each one got. Hidden when there are none. */
export function Statements({ statements }: { statements: Statement[] }) {
  if (statements.length === 0) return null
  return (
    <Section
      title="Statements of account"
      description={statements.length === 1 ? "1 statement" : `${statements.length} statements`}
      flush
    >
      <ul className="divide-y">
        {statements.map((statement) => (
          <FileItem
            key={statement.id}
            icon={Landmark}
            tile="bg-primary/[0.08] text-primary"
            title="Statement of account"
            subtitle={[
              fileLine(statement.file),
              statement.period_start && statement.period_end
                ? `${formatDate(statement.period_start)} – ${formatDate(statement.period_end)}`
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
            aside={
              <ToneBadge tone={STATEMENT_TONE[statement.status]} title={statement.failure_reason || undefined}>
                {statement.status_label}
              </ToneBadge>
            }
          />
        ))}
      </ul>
    </Section>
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
      })
    }
  }
  return files
}

/** Opens a file in a new tab, through the signed link the API sends with it. */
function ViewLink({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium hover:bg-muted"
    >
      <ExternalLink className="size-3.5" aria-hidden /> View
    </a>
  )
}

/**
 * Every file on the application in one list (supporting documents, statements and collateral papers), each with what
 * it belongs to, and a View link when the API sends one.
 */
export function Documents({ loan }: { loan: LoanDetail }) {
  const files = filesOf(loan)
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
          {files.map((item) => (
            <FileItem
              key={item.key}
              icon={item.icon}
              tile={item.tile}
              title={item.title}
              subtitle={`${item.belongsTo} · ${item.title === item.file.file_name ? formatSize(item.file.size) : fileLine(item.file)}`}
              aside={item.file.url ? <ViewLink url={item.file.url} /> : undefined}
            />
          ))}
        </ul>
      )}
    </Section>
  )
}
