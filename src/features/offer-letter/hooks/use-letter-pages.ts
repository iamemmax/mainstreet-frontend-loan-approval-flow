"use client"

import { useEffect, useState, type RefObject } from "react"
import { letterPages } from "../utils/letter-pages"

interface LetterPagesState {
  /** What the pages were drawn from, so stale pages are never shown as current. */
  key: string
  pages: string[]
  failed: boolean
}

/**
 * The letter in `copyRef` drawn as A4 pages (JPEG data URLs), redrawn whenever `key` (what the letter says) changes.
 * `pages` is null until the current letter's pages are ready, and `failed` is true when they couldn't be drawn.
 */
export function useLetterPages(copyRef: RefObject<HTMLDivElement | null>, key: string) {
  const [state, setState] = useState<LetterPagesState | null>(null)

  useEffect(() => {
    let isCurrent = true
    // Wait a frame so the copy has the new letter laid out before it's measured.
    const frame = requestAnimationFrame(() => {
      const letter = copyRef.current?.querySelector("article")
      if (!letter) return
      letterPages(letter)
        .then((pages) => isCurrent && setState({ key, pages, failed: false }))
        .catch(() => isCurrent && setState({ key, pages: [], failed: true }))
    })
    return () => {
      isCurrent = false
      cancelAnimationFrame(frame)
    }
  }, [copyRef, key])

  const isCurrent = state?.key === key
  return { pages: isCurrent ? state.pages : null, failed: isCurrent && state.failed }
}
