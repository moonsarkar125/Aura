import { XpHeader } from "@/components/aura/xp-header"
import { VaultGrid } from "@/components/aura/vault-grid"
import { ProfileSetup } from "@/components/aura/profile-settings"

export default function Page() {
  return (
    <main className="relative min-h-dvh">
      {/* ambient amethyst depth layers — subtle, low-stimulation */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(120% 80% at 50% -10%, rgba(58,34,93,0.45) 0%, rgba(7,4,13,0) 55%), radial-gradient(90% 60% at 100% 100%, rgba(93,58,155,0.18) 0%, rgba(7,4,13,0) 50%)",
        }}
      />

      <ProfileSetup />
      <XpHeader />

      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        <p className="aura-track-tight max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
          Choose a companion or open a tracker. Everything here is paced for calm
          focus — no flashes, no noise.
        </p>
      </div>

      <VaultGrid />
    </main>
  )
}
