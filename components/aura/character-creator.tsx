"use client"

import { useState } from "react"
import { X, Sparkles, AlertCircle, Copy, Check } from "lucide-react"
import { useAuraStore } from "@/lib/aura-store"
import { cn } from "@/lib/utils"

interface CharacterCreatorProps {
  onClose: () => void
}

const colorPresets = [
  { value: "#5d3a9b", label: "Aura Purple" },
  { value: "#b026ff", label: "Neon Amethyst" },
  { value: "#0ea5e9", label: "Sky Blue" },
  { value: "#10b981", label: "Calm Emerald" },
  { value: "#f59e0b", label: "Amber Glow" },
  { value: "#ec4899", label: "Soft Pink" },
]

export function CharacterCreator({ onClose }: CharacterCreatorProps) {
  const store = useAuraStore()
  const [tab, setTab] = useState<"create" | "import">("create")

  // Form states
  const [name, setName] = useState("")
  const [useCase, setUseCase] = useState("general")
  const [greeting, setGreeting] = useState("")
  const [directive, setDirective] = useState("")
  const [accent, setAccent] = useState("#5d3a9b")

  // Import state
  const [importCode, setImportCode] = useState("")
  const [errorMsg, setErrorMsg] = useState("")
  const [successMsg, setSuccessMsg] = useState("")

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const newChar = {
      id: `soul-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim(),
      useCase,
      greeting: greeting.trim() || `Hello, I'm ${name}. How can I support you today?`,
      directive: directive.trim() || `You are ${name}, a helpful assistant supporting the user.`,
      accent,
      vibe: "calm",
      isPublic: true,
      syncCount: 0,
      createdAt: Date.now(),
    }

    store.addCharacter(newChar)
    setSuccessMsg(`Soul "${name}" materialized successfully!`)
    setTimeout(() => {
      onClose()
    }, 1200)
  }

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSuccessMsg("")

    const imported = store.importSoulCode(importCode)
    if (!imported) {
      setErrorMsg("Invalid Soul Code. Please verify and try again.")
      return
    }

    // Verify it doesn't already exist
    const exists = store.characters.some((c) => c.name.toLowerCase() === imported.name.toLowerCase())
    if (exists) {
      imported.name = `${imported.name} (Imported)`
    }

    store.addCharacter(imported)
    setSuccessMsg(`Soul "${imported.name}" imported successfully!`)
    setTimeout(() => {
      onClose()
    }, 1200)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-md">
      <div className="aura-glass w-full max-w-md overflow-hidden rounded-3xl border border-primary/20 bg-[#140a22]/95 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="size-4 animate-pulse" />
            <h2 className="aura-track text-sm font-semibold text-foreground">
              Materialize Companion
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Tab selection */}
        <div className="flex border-b border-border bg-secondary/10">
          <button
            onClick={() => {
              setTab("create")
              setErrorMsg("")
              setSuccessMsg("")
            }}
            className={cn(
              "flex-1 py-3 text-center text-xs font-semibold border-b-2 transition-all duration-300",
              tab === "create"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-silver"
            )}
          >
            Design Soul
          </button>
          <button
            onClick={() => {
              setTab("import")
              setErrorMsg("")
              setSuccessMsg("")
            }}
            className={cn(
              "flex-1 py-3 text-center text-xs font-semibold border-b-2 transition-all duration-300",
              tab === "import"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-silver"
            )}
          >
            Import Soul Code
          </button>
        </div>

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="m-4 flex items-center gap-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
            <AlertCircle className="size-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="m-4 flex items-center gap-2 rounded-xl bg-primary/10 border border-primary/20 p-3 text-xs text-primary">
            <Check className="size-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Content */}
        <div className="p-6">
          {tab === "create" ? (
            <form onSubmit={handleCreate} className="space-y-4">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                  Companion Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sakura, Kaelen"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
                  required
                />
              </div>

              {/* Task/Use Case */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                  Specialized Task Focus
                </label>
                <select
                  value={useCase}
                  onChange={(e) => setUseCase(e.target.value)}
                  className="w-full rounded-xl border border-border bg-secondary/45 px-3 py-2.5 text-xs text-foreground focus:outline-none focus:border-primary/60 cursor-pointer"
                >
                  <option value="general">General Support & Grounding</option>
                  <option value="diary">Virtual Diary & Reflection</option>
                  <option value="alarm">Gentle Alarm Somatic Pacing</option>
                  <option value="reminder">Calm Reminder & Check-ins</option>
                  <option value="notes">Info-Dump & Notes Archivist</option>
                </select>
              </div>

              {/* Greeting */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                  Greeting Phrase
                </label>
                <input
                  type="text"
                  placeholder="What is their first message to you?"
                  value={greeting}
                  onChange={(e) => setGreeting(e.target.value)}
                  className="w-full rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
                />
              </div>

              {/* Directive */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                  Directive (Behavior Guidelines)
                </label>
                <textarea
                  placeholder="e.g. You are a soft, reassuring voice who asks the user about their day and reminds them to drink water."
                  value={directive}
                  onChange={(e) => setDirective(e.target.value)}
                  rows={2}
                  className="w-full rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 resize-none"
                />
              </div>

              {/* Accent Color Preset */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                  Soul Aura Accent Color
                </label>
                <div className="flex gap-2.5">
                  {colorPresets.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setAccent(preset.value)}
                      style={{ backgroundColor: preset.value }}
                      className={cn(
                        "size-6 rounded-full border-2 transition-all",
                        accent === preset.value
                          ? "border-foreground scale-110 shadow-[0_0_8px_rgba(255,255,255,0.4)]"
                          : "border-transparent"
                      )}
                      title={preset.label}
                    />
                  ))}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/80 transition-colors shadow-[0_0_12px_rgba(176,38,255,0.25)]"
              >
                Materialize Soul
              </button>
            </form>
          ) : (
            <form onSubmit={handleImport} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold font-mono">
                  Paste Soul Code (SOUL::...)
                </label>
                <textarea
                  placeholder="Paste the copied soul code here to materialize..."
                  value={importCode}
                  onChange={(e) => setImportCode(e.target.value)}
                  rows={6}
                  className="w-full rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 font-mono resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/80 transition-colors"
              >
                Import Soul
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
