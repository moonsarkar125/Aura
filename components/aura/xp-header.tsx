import { Settings } from "lucide-react"
import { userProfile } from "@/lib/aura-data"

export function XpHeader() {
  const pct = Math.min(
    100,
    Math.round((userProfile.xp / userProfile.xpToNext) * 100),
  )

  return (
    <header className="aura-glass sticky top-0 z-30 border-x-0 border-t-0">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-baseline gap-2">
          <h1 className="aura-track aura-glow-text font-sans text-xl font-light text-foreground sm:text-2xl">
            Aura
          </h1>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            vault
          </span>
        </div>

        {/* XP progress */}
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden flex-col items-end gap-1 sm:flex">
            <span className="aura-track-tight text-[11px] text-silver">
              {userProfile.rank}
            </span>
            <div
              className="h-1.5 w-36 overflow-hidden rounded-full bg-secondary"
              role="progressbar"
              aria-valuenow={userProfile.xp}
              aria-valuemin={0}
              aria-valuemax={userProfile.xpToNext}
              aria-label="Experience progress to next level"
            >
              <div
                className="h-full rounded-full bg-primary shadow-[0_0_10px_rgba(176,38,255,0.55)] transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <span className="aura-track rounded-full border border-border bg-secondary/60 px-3 py-1 font-mono text-xs font-medium text-foreground">
            +{userProfile.xp.toLocaleString()} XP
          </span>

          <button
            type="button"
            aria-label="Open settings"
            className="grid size-9 place-items-center rounded-full border border-border bg-secondary/50 text-silver transition-colors hover:border-primary hover:text-foreground"
          >
            <Settings className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  )
}
