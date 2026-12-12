"use client"

import { useRef, type ReactNode } from "react"
import { Button } from "@/components/ui/button"

/** A button that opens the file picker and hands back the one file chosen. */
export function PickFileButton({
  accept,
  onFile,
  disabled,
  title,
  variant = "outline",
  children,
}: {
  accept: string
  onFile: (file: File) => void
  disabled?: boolean
  /** Why it's disabled, or what it does. */
  title?: string
  variant?: "outline" | "ghost"
  children: ReactNode
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <>
      <Button
        type="button"
        variant={variant}
        size="sm"
        disabled={disabled}
        title={title}
        onClick={() => inputRef.current?.click()}
      >
        {children}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Cleared so picking the same file again still fires.
          event.target.value = ""
          if (file) onFile(file)
        }}
      />
    </>
  )
}
