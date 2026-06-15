"use client"

import { useMemo, useState } from "react"
import { cards, type FilterId } from "@/lib/aura-data"
import { FilterTabs } from "./filter-tabs"
import { CompanionCard } from "./companion-card"
import { TrackerCard } from "./tracker-card"
import { NodeCard } from "./node-card"

export function VaultGrid() {
  const [active, setActive] = useState<FilterId>("all")

  const visible = useMemo(
    () => cards.filter((c) => c.categories.includes(active)),
    [active],
  )

  return (
    <section aria-label="Companion and interest vault">
      <FilterTabs active={active} onChange={setActive} />

      <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <div className="columns-2 gap-3 sm:gap-4 lg:columns-3">
          {visible.map((card) => (
            <div key={card.id} className="mb-3 break-inside-avoid sm:mb-4">
              {card.kind === "companion" && <CompanionCard card={card} />}
              {card.kind === "tracker" && <TrackerCard card={card} />}
              {card.kind === "node" && <NodeCard card={card} />}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
