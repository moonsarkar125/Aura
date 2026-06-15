"use client"

import Image from "next/image"
import { cn } from "@/lib/utils"
import type { NodeCard as NodeCardType } from "@/lib/aura-data"
import { useCardSelect } from "./use-card-select"

export function NodeCard({ card }: { card: NodeCardType }) {
  const { selected, handlers } = useCardSelect()

  return (
    <article
      {...handlers}
      aria-pressed={selected}
      className={cn(
        "aura-glass relative w-full overflow-hidden rounded-2xl p-4 transition-all duration-300 hover:border-primary/40",
        selected && "aura-scanlines",
      )}
    >
      <div className="flex items-center gap-3">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-full border border-primary/40">
          <Image
            src={card.image || "/placeholder.svg"}
            alt={`Avatar of ${card.name}`}
            fill
            sizes="48px"
            className="object-cover object-top"
          />
        </div>
        <div>
          <p className="aura-track-tight text-[10px] uppercase text-primary">
            AI Companion Node
          </p>
          <h3 className="aura-track text-sm font-semibold text-foreground">
            {card.name}
          </h3>
        </div>
      </div>

      <blockquote className="mt-3 rounded-xl border border-border bg-secondary/40 p-3 text-xs leading-relaxed text-silver">
        {`"${card.quote}"`}
      </blockquote>
    </article>
  )
}
