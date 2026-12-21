"use client"

import { useState, type RefObject } from "react"
import { Loader2, Printer } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { printLetter } from "../utils/letter-pdf"

/** Prints the letter in `letterRef` as the same A4 pages as its PDF. */
export function PrintLetterButton({
  letterRef,
  fileName,
}: {
  letterRef: RefObject<HTMLDivElement | null>
  fileName: string
}) {
  const [isPreparing, setIsPreparing] = useState(false)

  const print = async () => {
    const letter = letterRef.current?.querySelector("article")
    if (!letter) return
    setIsPreparing(true)
    try {
      await printLetter(letter, fileName)
    } catch {
      toast.error("Couldn't prepare the letter for printing. Try again.")
    } finally {
      setIsPreparing(false)
    }
  }

  return (
    <Button type="button" variant="outline" onClick={() => void print()} disabled={isPreparing}>
      {isPreparing ? <Loader2 className="animate-spin" aria-hidden /> : <Printer aria-hidden />}
      {isPreparing ? "Preparing…" : "Print"}
    </Button>
  )
}
