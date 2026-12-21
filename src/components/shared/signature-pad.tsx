"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import { Check, Eraser } from "lucide-react"
import { Button } from "@/components/ui/button"
import { trimmedSignature } from "@/lib/image/ink-image"
import { cn } from "@/lib/utils"

/** Pen ink: a dark blue-black, as signatures are usually made. */
const INK = "#1b1f4a"
const PEN_WIDTH = 2.4

/** Where the pointer is on the canvas, in CSS pixels. */
function pointOf(event: PointerEvent<HTMLCanvasElement>) {
  const rect = event.currentTarget.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

/**
 * A box to sign in with a mouse, finger or stylus. "Use this signature" hands back the signature cropped to its
 * ink as a PNG data URL; Clear starts again.
 */
export function SignaturePad({ onSign, className }: { onSign: (dataUrl: string) => void; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const lastPoint = useRef<{ x: number; y: number } | null>(null)
  const [hasInk, setHasInk] = useState(false)

  // Sharp lines on high-density screens: the canvas is drawn at the screen's pixel ratio.
  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d", { willReadFrequently: true })
    if (!canvas || !context) return
    const ratio = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = Math.round(rect.width * ratio)
    canvas.height = Math.round(rect.height * ratio)
    context.scale(ratio, ratio)
    context.lineCap = "round"
    context.lineJoin = "round"
    context.lineWidth = PEN_WIDTH
    context.strokeStyle = INK
    context.fillStyle = INK
  }, [])

  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = pointOf(event)
    lastPoint.current = point
    const context = event.currentTarget.getContext("2d")
    context?.beginPath()
    context?.arc(point.x, point.y, PEN_WIDTH / 2, 0, Math.PI * 2)
    context?.fill()
    setHasInk(true)
  }

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const from = lastPoint.current
    const context = event.currentTarget.getContext("2d")
    if (!from || !context) return
    const to = pointOf(event)
    context.beginPath()
    context.moveTo(from.x, from.y)
    context.lineTo(to.x, to.y)
    context.stroke()
    lastPoint.current = to
  }

  const end = () => {
    lastPoint.current = null
  }

  const clear = () => {
    const canvas = canvasRef.current
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height)
    setHasInk(false)
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="relative overflow-hidden rounded-xl border bg-white shadow-xs">
        <canvas
          ref={canvasRef}
          aria-label="Sign here"
          className="block h-40 w-full cursor-crosshair touch-none"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onPointerLeave={end}
        />
        {/* The line to sign on, and the prompt until there's ink. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-6 bottom-9 border-b border-dashed border-neutral-300"
        />
        <span aria-hidden className="pointer-events-none absolute bottom-3 left-6 text-[11px] text-neutral-400">
          {hasInk ? "Signed" : "Sign above the line"}
        </span>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={clear} disabled={!hasInk}>
          <Eraser aria-hidden /> Clear
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={!hasInk}
          onClick={() => {
            const canvas = canvasRef.current
            if (canvas) onSign(trimmedSignature(canvas))
          }}
        >
          <Check aria-hidden /> Use this signature
        </Button>
      </div>
    </div>
  )
}
