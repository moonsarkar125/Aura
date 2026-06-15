"use client"

import { cn } from "@/lib/utils"
import { filters, type FilterId } from "@/lib/aura-data"

export function FilterTabs({
  active,
  onChange,
}: {
  active: FilterId
  onChange: (id: FilterId) => void
}) {
  return (
    <nav
      aria-label="Filter companions and trackers"
      className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 py-4 sm:justify-center sm:px-6"
    >
      {filters.map((f) => {
        const isActive = f.id === active
        return (
          <button
            key={f.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(f.id)}
            className={cn(
              "aura-track-tight shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-all duration-300",
              isActive
                ? "border-foreground/70 bg-secondary/70 text-foreground shadow-[0_0_12px_rgba(176,38,255,0.25)]"
                : "border-border bg-transparent text-muted-foreground hover:border-primary/60 hover:text-silver",
            )}
          >
            {f.label}
          </button>
        )
      })}
    </nav>
  )
}
