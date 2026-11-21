"use client"

import { Minus, Plus, Scan } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import { cn } from "@/lib/utils"

/** The zoom steps an image can take, like the PDF viewer's. */
const ZOOMS = [1, 1.5, 2, 3] as const

/**
 * One image, as large as fits, with a floating zoom control. Clicking the image zooms in, and back out at the top
 * step; once zoomed it scrolls in its frame.
 */
export function ImageStage({ url, alt }: { url: string; alt: string }) {
  const [step, setStep] = useState(0)
  const zoom = ZOOMS[step]
  const zoomBy = (delta: 1 | -1) => setStep((current) => Math.min(ZOOMS.length - 1, Math.max(0, current + delta)))

  return (
    <div className="relative flex size-full max-w-6xl flex-col">
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto [scrollbar-width:thin]">
        <button
          type="button"
          onClick={() => setStep((current) => (current === ZOOMS.length - 1 ? 0 : current + 1))}
          aria-label={zoom === ZOOMS.at(-1) ? "Zoom out" : "Zoom in"}
          className={cn(
            "shrink-0 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-white/60",
            zoom === ZOOMS.at(-1) ? "cursor-zoom-out" : "cursor-zoom-in",
          )}
          style={{ width: zoom === 1 ? undefined : `${zoom * 100}%` }}
        >
          {/* Unoptimised: a private, signed link, so the server mustn't fetch and cache it. */}
          <Image
            src={url}
            alt={alt}
            width={1600}
            height={1600}
            unoptimized
            className={cn(
              "h-auto w-auto rounded-2xl object-contain shadow-[0_32px_80px_-24px_rgb(0_0_0/0.7)] ring-1 ring-white/10 duration-300 animate-in fade-in zoom-in-95",
              zoom === 1 ? "max-h-[calc(100svh-17rem)] max-w-full" : "w-full max-w-none",
            )}
          />
        </button>
      </div>

      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-sidebar/90 p-1 text-white shadow-lg ring-1 ring-white/10 backdrop-blur">
        <button
          type="button"
          onClick={() => zoomBy(-1)}
          disabled={step === 0}
          aria-label="Zoom out"
          className="flex size-8 items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-40"
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <span className="tabular w-12 text-center text-xs">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          onClick={() => zoomBy(1)}
          disabled={step === ZOOMS.length - 1}
          aria-label="Zoom in"
          className="flex size-8 items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-40"
        >
          <Plus className="size-4" aria-hidden />
        </button>
        <span aria-hidden className="h-4 w-px bg-white/15" />
        <button
          type="button"
          onClick={() => setStep(0)}
          disabled={step === 0}
          aria-label="Fit to screen"
          title="Fit to screen"
          className="flex size-8 items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-40"
        >
          <Scan className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}
