"use client"

import { ChevronLeft, ChevronRight, FileWarning } from "lucide-react"
import { useEffect } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { DocumentArt } from "./document-art"
import { ImageStage } from "./image-stage"
import { PdfPages } from "./pdf-pages"
import { ViewerFilmstrip } from "./viewer-filmstrip"
import { ViewerHeader } from "./viewer-header"
import type { ViewerItem } from "./viewer-items"

export type { ViewerItem }

interface DocumentViewerProps {
  items: ViewerItem[]
  index: number | null
  onIndexChange: (index: number | null) => void
}

/** The frosted arrows either side of the file. */
const NAV_BUTTON =
  "absolute z-10 hidden sm:flex size-12 items-center justify-center rounded-full bg-white/10 text-white shadow-lg ring-1 ring-white/15 backdrop-blur transition-all hover:scale-105 hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"

/** What the stage shows: the PDF itself, the image itself, or a note that this file can't be previewed. */
function Stage({ item }: { item: ViewerItem }) {
  if (item.url && item.kind === "pdf") {
    // Drawn in the page with pdf.js, so it works the same in every browser and never leaves the viewer.
    return (
      <PdfPages
        key={item.id}
        url={item.url}
        fallback={
          <div className="flex flex-col items-center gap-4 text-center">
            <DocumentArt
              type={item.type}
              name={item.name}
              className="h-44 w-auto overflow-hidden rounded-xl opacity-60"
            />
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-2 font-semibold">
                <FileWarning className="size-4" aria-hidden /> This PDF couldn&apos;t be opened
              </div>
              <p className="text-sm text-white/60">
                It may be damaged or protected. Download it to try on your computer.
              </p>
            </div>
          </div>
        }
        refusedFallback={
          <div className="flex flex-col items-center gap-4 text-center">
            <DocumentArt
              type={item.type}
              name={item.name}
              className="h-44 w-auto overflow-hidden rounded-xl opacity-60"
            />
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-2 font-semibold">
                <FileWarning className="size-4" aria-hidden /> The file storage refused this file
              </div>
              <p className="max-w-md text-sm text-white/60">
                Its link may have expired, or the storage isn&apos;t set to deliver PDFs. Reopen the application for a
                fresh link; if it still fails, ask your administrator to check the file storage settings.
              </p>
            </div>
          </div>
        }
      />
    )
  }
  if (item.url && item.kind === "image") {
    return <ImageStage key={item.id} url={item.url} alt={item.title} />
  }
  return (
    <div key={item.id} className="flex flex-col items-center gap-5 text-center duration-300 animate-in fade-in">
      <DocumentArt
        type={item.type}
        name={item.name}
        className="h-56 w-auto overflow-hidden rounded-xl opacity-60 shadow-2xl"
      />
      <div className="space-y-1">
        <div className="flex items-center justify-center gap-2 font-semibold">
          <FileWarning className="size-4" aria-hidden />{" "}
          {item.url ? "This file type can't be previewed" : "File not available to preview"}
        </div>
        <p className="text-sm text-white/60">
          {item.url
            ? "Download it to open it on your computer."
            : (item.unavailableReason ?? "It was recorded at intake but hasn't been stored for viewing yet.")}
        </p>
      </div>
    </div>
  )
}

/**
 * Full-screen viewer: a top bar with the file and its actions, the file large on a soft spotlight, arrows and keys to
 * move, and a filmstrip of every file grouped by what it belongs to.
 */
export function DocumentViewer({ items, index, onIndexChange }: DocumentViewerProps) {
  const open = index !== null
  const current = index !== null ? items[index] : null
  const go = (delta: number) => index !== null && onIndexChange((index + delta + items.length) % items.length)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(1)
      if (event.key === "ArrowLeft") go(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onIndexChange(null)}>
      <DialogContent
        showCloseButton={false}
        className="flex h-svh w-screen max-w-none flex-col gap-0 rounded-none border-0 bg-sidebar p-0 text-white sm:max-w-none"
      >
        {current && index !== null && (
          <>
            <ViewerHeader
              item={current}
              position={index + 1}
              total={items.length}
              onClose={() => onIndexChange(null)}
            />

            <div className="relative flex min-h-0 flex-1 items-center justify-center bg-[radial-gradient(ellipse_at_center,rgb(255_255_255/0.07),transparent_65%)] px-4 py-6 sm:px-20">
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous file"
                  className={cn(NAV_BUTTON, "left-3 sm:left-6")}
                >
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
              )}
              <Stage item={current} />
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next file"
                  className={cn(NAV_BUTTON, "right-3 sm:right-6")}
                >
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              )}
              <span className="absolute right-6 bottom-5 hidden text-[11px] text-white/40 lg:block">
                ← → to move · Esc to close
              </span>
            </div>

            {items.length > 1 && <ViewerFilmstrip items={items} index={index} onPick={onIndexChange} />}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
