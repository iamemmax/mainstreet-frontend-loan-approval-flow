"use client"

import { Download, ExternalLink, FileImage, FileText, File as FileIcon, X, type LucideIcon } from "lucide-react"
import { DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { ViewerItem } from "./viewer-items"

/** The file-type tile beside the title. */
const KIND_ICON: Record<ViewerItem["kind"], { icon: LucideIcon; tile: string }> = {
  pdf: { icon: FileText, tile: "bg-destructive/20 text-red-200" },
  image: { icon: FileImage, tile: "bg-info/25 text-sky-200" },
  other: { icon: FileIcon, tile: "bg-white/10 text-white/80" },
}

const ACTION =
  "flex size-9 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:outline-none"

/** The viewer's top bar: what the file is and whose, where it sits in the set, then open, download and close. */
export function ViewerHeader({
  item,
  position,
  total,
  onClose,
}: {
  item: ViewerItem
  /** This file's place in the set, from 1. */
  position: number
  total: number
  onClose: () => void
}) {
  const { icon: Icon, tile } = KIND_ICON[item.kind]
  return (
    <header className="flex shrink-0 items-center gap-4 border-b border-white/10 bg-black/20 px-4 py-3 backdrop-blur-md sm:px-6">
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", tile)}>
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <DialogTitle className="flex items-center gap-2 text-[15px] font-semibold text-white">
          <span className="truncate">{item.title}</span>
          <span className="shrink-0 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white/70">
            {item.badge}
          </span>
        </DialogTitle>
        <DialogDescription className="truncate text-[13px] text-white/55">{item.subtitle}</DialogDescription>
      </div>
      {total > 1 && (
        <span className="tabular hidden shrink-0 text-[13px] text-white/55 sm:block">
          {position} of {total}
        </span>
      )}
      <div className="flex shrink-0 items-center gap-1 rounded-full bg-white/[0.06] p-1 ring-1 ring-white/10">
        {item.url && (
          <>
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              aria-label="Open in a new tab"
              title="Open in a new tab"
              className={ACTION}
            >
              <ExternalLink className="size-4" aria-hidden />
            </a>
            <a
              href={item.url}
              download={item.fileName}
              aria-label={`Download ${item.fileName}`}
              title="Download"
              className={ACTION}
            >
              <Download className="size-4" aria-hidden />
            </a>
            <span aria-hidden className="mx-0.5 h-5 w-px bg-white/15" />
          </>
        )}
        <button type="button" onClick={onClose} aria-label="Close" title="Close (Esc)" className={ACTION}>
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </header>
  )
}
