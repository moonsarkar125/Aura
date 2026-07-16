"use client"

import React, { useState } from "react"
import { useAuraStore } from "@/lib/aura-store"
import { Check, Sparkles, X, User, Trophy, Zap, Calendar } from "lucide-react"
import { cn } from "@/lib/utils"

export function ProfileSetup() {
  const store = useAuraStore()
  const [name, setName] = useState("")

  if (!store.ready || store.profile.name !== "") return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    store.setProfileName(name.trim())
    // Add initial greeting to chat or just set it
    store.addXp(50) // reward for first sign up!
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-4 backdrop-blur-lg animate-in fade-in duration-500">
      <div className="aura-glass w-full max-w-md overflow-hidden rounded-3xl border border-primary/20 bg-[#140a22]/98 shadow-2xl p-8 space-y-6 relative">
        <div className="absolute top-0 right-0 -z-10 size-48 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

        <div className="text-center space-y-2">
          <div className="inline-flex size-14 items-center justify-center rounded-full bg-primary/20 border border-primary/30 text-primary mb-2">
            <Sparkles className="size-6 animate-pulse" />
          </div>
          <h2 className="aura-track text-xl font-bold text-foreground">
            Materialize Your Aura
          </h2>
          <p className="text-xs text-muted-foreground max-w-xs mx-auto">
            Welcome to your calm, anime-inspired focus vault. Tell us your name to initiate your companion.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              Your Name
            </label>
            <input
              type="text"
              placeholder="e.g. Shreya, Akira"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={20}
              className="w-full rounded-xl border border-border bg-secondary/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 transition-all font-sans"
              required
              autoFocus
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground hover:bg-primary/80 transition-all shadow-[0_0_15px_rgba(176,38,255,0.25)] flex items-center justify-center gap-2"
          >
            <Check className="size-4" />
            Enter Vault (+50 XP)
          </button>
        </form>
      </div>
    </div>
  )
}

interface SettingsModalProps {
  onClose: () => void
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const store = useAuraStore()
  const [name, setName] = useState(store.profile.name)
  const [showSaved, setShowSaved] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    store.setProfileName(name.trim())
    setShowSaved(true)
    setTimeout(() => {
      setShowSaved(false)
      onClose()
    }, 1000)
  }

  const progressPercent = Math.min(
    100,
    Math.round((store.profile.xp / store.profile.xpToNext) * 100)
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-md animate-in fade-in duration-300">
      <div className="aura-glass w-full max-w-md overflow-hidden rounded-3xl border border-primary/20 bg-[#140a22]/95 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2 text-primary">
            <User className="size-4" />
            <h2 className="aura-track text-sm font-semibold text-foreground">
              Aura Settings & Stats
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* RPG Stats Card */}
          <div className="bg-secondary/40 border border-border rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="size-4 text-amber-400" />
                <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                  RPG Progression
                </span>
              </div>
              <span className="text-[10px] font-semibold text-primary uppercase bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                Rank: {store.profile.rank}
              </span>
            </div>

            <div className="flex justify-between items-baseline">
              <span className="text-lg font-bold text-foreground font-mono">
                Level {store.profile.level}
              </span>
              <span className="text-xs text-silver font-mono">
                {store.profile.xp} / {store.profile.xpToNext} XP
              </span>
            </div>

            {/* progress bar */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary border border-border/10">
              <div
                className="h-full rounded-full bg-primary shadow-[0_0_10px_rgba(176,38,255,0.6)] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-border/20 mt-2">
              <div className="flex items-center gap-2">
                <Zap className="size-3.5 text-orange-400" />
                <div className="text-[10px]">
                  <span className="block font-bold font-mono">{store.profile.streak} Days</span>
                  <span className="text-muted-foreground">Active Streak</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="size-3.5 text-pink-400" />
                <div className="text-[10px]">
                  <span className="block font-bold font-mono">{store.profile.completedTasksCount} Logs</span>
                  <span className="text-muted-foreground">Total Operations</span>
                </div>
              </div>
            </div>
          </div>

          {/* Edit Profile Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                Edit Username
              </label>
              <input
                type="text"
                placeholder="Enter new username"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={20}
                className="w-full rounded-xl border border-border bg-secondary/30 px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary/60 transition-all"
                required
              />
            </div>

            <button
              type="submit"
              disabled={showSaved}
              className="w-full rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/80 transition-colors shadow-lg flex items-center justify-center gap-2"
            >
              {showSaved ? "Saved Successfully!" : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
