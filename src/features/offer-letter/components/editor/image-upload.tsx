"use client"

import { RotateCcw } from "lucide-react"
import { toast } from "sonner"
import { FileDropZone } from "@/components/shared/file-drop-zone"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The biggest image accepted. */
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024

/** Reads an uploaded image with `read`, telling the user when it can't be used. */
async function readUpload(file: File | undefined, read: (file: File) => Promise<string>): Promise<string | null> {
  if (!file) return null
  if (!file.type.startsWith("image/")) {
    toast.error("Upload a PNG or JPG image.")
    return null
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    toast.error("That image is over 5 MB. Upload a smaller one.")
    return null
  }
  try {
    return await read(file)
  } catch (error) {
    toast.error(error instanceof Error ? error.message : "Couldn't read that image.")
    return null
  }
}

interface UploadedImageProps {
  src: string
  alt: string
  /** The button that removes it, e.g. "Sign again" or "Remove". */
  clearLabel: string
  onClear: () => void
  className?: string
}

/** An image as it will print, on white, with a way to remove it. */
export function UploadedImage({ src, alt, clearLabel, onClear, className }: UploadedImageProps) {
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-white p-3 shadow-xs">
      <div className={cn("flex h-20 flex-1 items-center justify-center", className)}>
        {/* A data URL made in the browser, so next/image has nothing to optimise. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="max-h-full max-w-full object-contain" />
      </div>
      <Button type="button" variant="outline" size="sm" onClick={onClear}>
        <RotateCcw aria-hidden /> {clearLabel}
      </Button>
    </div>
  )
}

interface ImageDropProps {
  /** What to drop, e.g. "Drop an image of the stamp here, or click to choose". */
  label: string
  hint: string
  /** Turns the file into the data URL kept on the letter; throws with a message the user can act on. */
  read: (file: File) => Promise<string>
  onChange: (image: string) => void
}

/** A drop zone for one PNG, JPG or WebP image up to 5 MB, read into a data URL. */
export function ImageDrop({ label, hint, read, onChange }: ImageDropProps) {
  return (
    <FileDropZone
      accept="image/png,image/jpeg,image/webp"
      label={label}
      hint={hint}
      onFiles={(files) => {
        void readUpload(files[0], read).then((image) => image && onChange(image))
      }}
    />
  )
}
