"use client"

import Image from "next/image"
import { Book, Clock, Heart, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import type { CompanionCard as CompanionCardType } from "@/lib/aura-data"
import { useCardSelect } from "./use-card-select"

const iconMap = {
  clock: Clock,
  book: Book,
  sparkles: Sparkles,
  heart: Heart,
}

export function CompanionCard({ card }: { card: CompanionCardType }) {
  const { selected, handlers } = useCardSelect()

  return (
    <article
      {...handlers}
      aria-pressed={selected}
      className={cn(
        "aura-glass group relative w-full overflow-hidden rounded-2xl text-left transition-all duration-300 hover:border-primary/40",
        selected && "aura-scanlines",
      )}
    >
      {/* Portrait */}
      <div
        className={cn(
          "relative w-full overflow-hidden",
          card.span === "tall" ? "aspect-[3/4]" : "aspect-square",
        )}
      >
        <Image
          src={card.image || "/placeholder.svg"}
          alt={`Portrait of ${card.name}`}
          fill
          sizes="(max-width: 640px) 50vw, 33vw"
          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {/* fade portrait into the card tint */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#07040d] via-[#140a22]/70 to-transparent" />
      </div>

      {/* Body */}
      <div className="relative -mt-10 space-y-2 p-4">
        <p className="aura-track-tight text-[10px] uppercase text-primary">
          {card.role}
        </p>
        <h3 className="aura-track text-lg font-semibold text-foreground">
          {card.name}
        </h3>
        <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
          {card.description}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {card.tags.map((tag) => {
            const Icon = iconMap[tag.icon]
            return (
              <span
                key={tag.label}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary/50 px-2 py-0.5 text-[10px] text-silver"
              >
                <Icon className="size-3" aria-hidden="true" />
                {tag.label}
              </span>
            )
          })}
        </div>
      </div>
    </article>
  )
}
