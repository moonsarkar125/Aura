"use client"

import { useMemo, useState } from "react"
import { cards, type FilterId, type AuraCard } from "@/lib/aura-data"
import { FilterTabs } from "./filter-tabs"
import { CompanionCard } from "./companion-card"
import { TrackerCard } from "./tracker-card"
import { NodeCard } from "./node-card"
import { useAuraStore } from "@/lib/aura-store"
import { ChatDrawer } from "./chat-drawer"
import { CharacterCreator } from "./character-creator"
import { Plus } from "lucide-react"

export function VaultGrid() {
  const [active, setActive] = useState<FilterId>("all")
  const store = useAuraStore()
  const [activeCompanion, setActiveCompanion] = useState<AuraCard | null>(null)
  const [showCreator, setShowCreator] = useState(false)

  // Map custom characters to CompanionCards
  const customCompanionCards = useMemo(() => {
    return store.characters.map((char) => ({
      kind: "companion" as const,
      id: char.id,
      name: char.name,
      role: char.useCase === "diary"
        ? "Virtual Diary Companion"
        : char.useCase === "alarm"
        ? "Somatic Alarm Assistant"
        : char.useCase === "reminder"
        ? "Reminder Assistant"
        : char.useCase === "notes"
        ? "Info-Dump Notes Archivist"
        : "Custom Assistant",
      description: char.directive || "A custom companion designed by you.",
      image: "",
      tags: [
        { icon: "sparkles" as const, label: char.useCase },
      ],
      categories: ["all" as FilterId, "social" as FilterId],
      span: "short" as const,
    }))
  }, [store.characters])

  // Combine standard and custom cards
  const allCards = useMemo(() => {
    if (!store.ready) return cards
    return [...cards, ...customCompanionCards]
  }, [store.ready, customCompanionCards])

  const visible = useMemo(
    () => allCards.filter((c) => c.categories.includes(active)),
    [allCards, active],
  )

  return (
    <section aria-label="Companion and interest vault">
      <FilterTabs active={active} onChange={setActive} />

      <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <div className="columns-2 gap-3 sm:gap-4 lg:columns-3">
          {/* Materialize Soul Button Card (Visible under All and Social filters) */}
          {(active === "all" || active === "social") && (
            <div className="mb-3 break-inside-avoid sm:mb-4">
              <button
                onClick={() => setShowCreator(true)}
                className="w-full h-[160px] rounded-2xl border border-dashed border-primary/30 bg-secondary/15 flex flex-col items-center justify-center gap-2 hover:border-primary/60 hover:bg-primary/5 transition-all duration-300 group cursor-pointer"
              >
                <div className="grid size-9 place-items-center rounded-full bg-secondary text-primary group-hover:bg-primary/20 group-hover:text-primary-foreground transition-all duration-300">
                  <Plus className="size-5" />
                </div>
                <span className="aura-track text-xs font-semibold text-foreground">
                  Materialize Soul
                </span>
                <span className="text-[10px] text-muted-foreground">
                  Design a custom AI companion
                </span>
              </button>
            </div>
          )}

          {visible.map((card) => (
            <div key={card.id} className="mb-3 break-inside-avoid sm:mb-4">
              {card.kind === "companion" && (
                <CompanionCard
                  card={card}
                  onSelect={() => setActiveCompanion(card)}
                />
              )}
              {card.kind === "tracker" && <TrackerCard card={card} />}
              {card.kind === "node" && <NodeCard card={card} />}
            </div>
          ))}
        </div>
      </div>

      {/* Chat & Tasks Drawer */}
      {activeCompanion && (
        <ChatDrawer
          companion={activeCompanion}
          onClose={() => setActiveCompanion(null)}
        />
      )}

      {/* Character Creator Modal */}
      {showCreator && (
        <CharacterCreator onClose={() => setShowCreator(false)} />
      )}
    </section>
  )
}
