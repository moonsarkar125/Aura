"use client"

import { useState } from "react"
import Image from "next/image"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { TrackerCard as TrackerCardType } from "@/lib/aura-data"

import { useAuraStore } from "@/lib/aura-store"

export function TrackerCard({ card }: { card: TrackerCardType }) {
  const store = useAuraStore()
  const [items, setItems] = useState(card.checklist)
  const [pulse, setPulse] = useState(false)

  const pct = Math.min(100, Math.round((card.current / card.total) * 100))

  function toggle(index: number) {
    const targetItem = items[index]
    const willBeDone = !targetItem.done

    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, done: willBeDone } : item,
      ),
    )
    
    if (willBeDone) {
      store.addXp(card.xpPerLog)
    }

    setPulse(true)
    window.setTimeout(() => setPulse(false), 500)
  }

  return (
    <article
      className={cn(
        "aura-glass relative w-full overflow-hidden rounded-2xl",
        pulse && "aura-pulse",
      )}
    >
      {card.cover && (
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          <Image
            src={card.cover || "/placeholder.svg"}
            alt={`Cover art for ${card.title}`}
            fill
            sizes="(max-width: 640px) 50vw, 33vw"
            className="object-cover blur-[1px]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07040d] to-[#140a22]/30" />
        </div>
      )}

      <div className="space-y-3 p-4">
        <h3 className="aura-track text-sm font-semibold text-foreground">
          {card.title}
        </h3>

        {/* Progress */}
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] text-muted-foreground">
              {card.unit}
            </span>
            <span className="font-mono text-xs text-silver">
              {card.current} / {card.total}
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
            role="progressbar"
            aria-valuenow={card.current}
            aria-valuemin={0}
            aria-valuemax={card.total}
            aria-label={card.unit}
          >
            <div
              className="h-full rounded-full bg-primary shadow-[0_0_10px_rgba(176,38,255,0.5)] transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Checklist */}
        <ul className="space-y-1">
          {items.map((item, i) => (
            <li key={item.label}>
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-pressed={item.done}
                className="flex w-full items-center gap-2 rounded-md py-1 text-left transition-colors"
              >
                <span
                  className={cn(
                    "grid size-4 shrink-0 place-items-center rounded-[5px] border transition-all duration-300",
                    item.done
                      ? "border-primary bg-primary/25 text-primary"
                      : "border-border text-transparent",
                  )}
                >
                  <Check className="size-3" aria-hidden="true" />
                </span>
                <span
                  className={cn(
                    "text-xs transition-colors duration-300",
                    item.done
                      ? "text-primary line-through"
                      : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </span>
              </button>
            </li>
          ))}
        </ul>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {card.metaTags?.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border px-2 py-0.5 text-[10px] text-silver"
            >
              {tag}
            </span>
          ))}
          <span className="ml-auto rounded-full bg-primary/15 px-2 py-0.5 font-mono text-[10px] text-primary">
            +{card.xpPerLog} XP / log
          </span>
        </div>
      </div>
    </article>
  )
}
