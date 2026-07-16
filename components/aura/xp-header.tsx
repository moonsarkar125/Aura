"use client"

import React, { useState } from "react"
import { Settings } from "lucide-react"
import { useAuraStore } from "@/lib/aura-store"
import { SettingsModal } from "./profile-settings"

export function XpHeader() {
  const store = useAuraStore()
  const [showSettings, setShowSettings] = useState(false)

  const profile = store.profile

  const pct = Math.min(
    100,
    Math.round((profile.xp / profile.xpToNext) * 100),
  )

  const getPersonalizedGreeting = (name: string) => {
    const hr = new Date().getHours()
    let greeting = "Hello"
    if (hr < 12) greeting = "Good morning"
    else if (hr < 17) greeting = "Good afternoon"
    else greeting = "Good evening"
    return `${greeting}, ${name || "User"}!`
  }

  return (
    <header className="aura-glass sticky top-0 z-30 border-x-0 border-t-0">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3 sm:px-6">
        <div className="flex flex-col">
          <div className="flex items-baseline gap-2">
            <h1 className="aura-track aura-glow-text font-sans text-lg font-light text-foreground sm:text-xl">
              Aura
            </h1>
            <span className="hidden text-[10px] text-muted-foreground sm:inline">
              vault
            </span>
          </div>
          {store.ready && profile.name && (
            <p className="text-[10px] text-primary font-medium tracking-tight animate-fade-in">
              {getPersonalizedGreeting(profile.name)}
            </p>
          )}
        </div>

        {/* XP progress */}
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden flex-col items-end gap-1 sm:flex">
            <span className="aura-track-tight text-[11px] text-silver font-medium">
              {profile.rank} · Lv. {profile.level}
            </span>
            <div
              className="h-1.5 w-36 overflow-hidden rounded-full bg-secondary"
              role="progressbar"
              aria-valuenow={profile.xp}
              aria-valuemin={0}
              aria-valuemax={profile.xpToNext}
              aria-label="Experience progress to next level"
            >
              <div
                className="h-full rounded-full bg-primary shadow-[0_0_10px_rgba(176,38,255,0.55)] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <span className="aura-track rounded-full border border-border bg-secondary/60 px-3 py-1 font-mono text-xs font-medium text-foreground">
            +{profile.xp.toLocaleString()} XP
          </span>

          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="Open settings"
            className="grid size-9 place-items-center rounded-full border border-border bg-secondary/50 text-silver transition-colors hover:border-primary hover:text-foreground cursor-pointer"
          >
            <Settings className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
    </header>
  )
}
