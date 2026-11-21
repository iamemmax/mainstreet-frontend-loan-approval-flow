"use client"

import { cn } from "@/lib/utils"
import { DocumentThumb } from "./document-thumb"
import type { ViewerItem } from "./viewer-items"

/**
 * Every file as a thumbnail with its name, grouped (e.g. Identity, Statements, Collateral). The current one lifts and
 * is outlined; picking another opens it.
 */
export function ViewerFilmstrip({
  items,
  index,
  onPick,
}: {
  items: ViewerItem[]
  index: number
  onPick: (index: number) => void
}) {
  const groups = [...new Set(items.map((item) => item.group))]
  return (
    <nav
      aria-label="Files"
      className="shrink-0 overflow-x-auto border-t border-white/10 bg-black/20 px-4 py-4 backdrop-blur-md [scrollbar-width:thin] sm:px-6"
    >
      {/* Centred when it fits; when it doesn't, it scrolls from the first file rather than cutting it off. */}
      <div className="mx-auto flex w-max gap-8">
        {groups.map((group) => (
          <div key={group} className="shrink-0 space-y-2">
            <div className="text-[11px] font-semibold tracking-[0.08em] text-white/45 uppercase">{group}</div>
            <div className="flex gap-3">
              {items.map((item, i) =>
                item.group === group ? (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPick(i)}
                    aria-label={item.title}
                    aria-current={i === index}
                    className="group w-20 space-y-1.5 text-left outline-none"
                  >
                    <span
                      className={cn(
                        "block overflow-hidden rounded-xl ring-2 transition-all duration-200 group-focus-visible:ring-white/60",
                        i === index
                          ? "-translate-y-0.5 shadow-[0_10px_24px_-10px_rgb(0_0_0/0.8)] ring-brand-accent"
                          : "opacity-55 ring-white/10 group-hover:opacity-100",
                      )}
                    >
                      <DocumentThumb item={item} className="h-14 w-20" />
                    </span>
                    <span
                      className={cn(
                        "block truncate text-[11px]",
                        i === index ? "font-medium text-white" : "text-white/55 group-hover:text-white/80",
                      )}
                    >
                      {item.title}
                    </span>
                  </button>
                ) : null,
              )}
            </div>
          </div>
        ))}
      </div>
    </nav>
  )
}
