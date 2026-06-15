"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import type { CustomCharacter } from "@/lib/aura-data"

export type LayoutMode = "expanded" | "hud-ring"

type AuraState = {
  characters: CustomCharacter[]
  spoons: number
  layout: LayoutMode
}

type AuraStore = AuraState & {
  ready: boolean
  addCharacter: (c: CustomCharacter) => void
  removeCharacter: (id: string) => void
  setSpoons: (n: number) => void
  setLayout: (m: LayoutMode) => void
  exportSoulCode: (c: CustomCharacter) => string
  importSoulCode: (code: string) => CustomCharacter | null
  exportConfig: () => string
}

const STORAGE_KEY = "aura.store.v1"

const AuraContext = createContext<AuraStore | null>(null)

function readInitial(): AuraState {
  const fallback: AuraState = { characters: [], spoons: 3, layout: "expanded" }
  if (typeof window === "undefined") return fallback
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<AuraState>
    return {
      characters: Array.isArray(parsed.characters) ? parsed.characters : [],
      spoons:
        typeof parsed.spoons === "number" ? clampSpoons(parsed.spoons) : 3,
      layout: parsed.layout === "hud-ring" ? "hud-ring" : "expanded",
    }
  } catch {
    return fallback
  }
}

function clampSpoons(n: number) {
  return Math.max(1, Math.min(5, Math.round(n)))
}

/** Base64 round-trip of the JSON, made copy-paste & URL safe. */
function encodeSoul(payload: unknown): string {
  const json = JSON.stringify(payload)
  if (typeof window === "undefined") return ""
  const b64 = window.btoa(unescape(encodeURIComponent(json)))
  return `SOUL::${b64}`
}

export function AuraStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuraState>(() => ({
    characters: [],
    spoons: 3,
    layout: "expanded",
  }))
  const [ready, setReady] = useState(false)

  // Hydrate from localStorage on mount (avoids SSR mismatch).
  useEffect(() => {
    setState(readInitial())
    setReady(true)
  }, [])

  // Persist on every change once hydrated.
  useEffect(() => {
    if (!ready) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage full / unavailable — fail quietly, stay light & fast
    }
  }, [state, ready])

  const addCharacter = useCallback((c: CustomCharacter) => {
    setState((s) => ({ ...s, characters: [c, ...s.characters] }))
  }, [])

  const removeCharacter = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      characters: s.characters.filter((c) => c.id !== id),
    }))
  }, [])

  const setSpoons = useCallback((n: number) => {
    setState((s) => ({ ...s, spoons: clampSpoons(n) }))
  }, [])

  const setLayout = useCallback((m: LayoutMode) => {
    setState((s) => ({ ...s, layout: m }))
  }, [])

  const exportSoulCode = useCallback((c: CustomCharacter) => {
    const { id, createdAt, syncCount, ...portable } = c
    return encodeSoul(portable)
  }, [])

  const importSoulCode = useCallback((code: string): CustomCharacter | null => {
    try {
      const trimmed = code.trim().replace(/^SOUL::/, "")
      const json = decodeURIComponent(escape(window.atob(trimmed)))
      const data = JSON.parse(json) as Partial<CustomCharacter>
      if (!data || typeof data.name !== "string" || !data.useCase) return null
      return {
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `soul-${Date.now()}`,
        name: data.name,
        directive: data.directive ?? "",
        greeting: data.greeting ?? "",
        useCase: data.useCase,
        vibe: data.vibe ?? "literal",
        accent: data.accent ?? "#5d3a9b",
        isPublic: Boolean(data.isPublic),
        syncCount: 0,
        createdAt: Date.now(),
      }
    } catch {
      return null
    }
  }, [])

  const exportConfig = useCallback(() => {
    return JSON.stringify(
      { app: "Aura", version: 1, exportedAt: new Date().toISOString(), ...state },
      null,
      2,
    )
  }, [state])

  const value = useMemo<AuraStore>(
    () => ({
      ...state,
      ready,
      addCharacter,
      removeCharacter,
      setSpoons,
      setLayout,
      exportSoulCode,
      importSoulCode,
      exportConfig,
    }),
    [
      state,
      ready,
      addCharacter,
      removeCharacter,
      setSpoons,
      setLayout,
      exportSoulCode,
      importSoulCode,
      exportConfig,
    ],
  )

  return <AuraContext.Provider value={value}>{children}</AuraContext.Provider>
}

export function useAuraStore() {
  const ctx = useContext(AuraContext)
  if (!ctx) {
    throw new Error("useAuraStore must be used within an AuraStoreProvider")
  }
  return ctx
}
