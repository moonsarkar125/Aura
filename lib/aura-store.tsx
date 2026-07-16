"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import type {
  CustomCharacter,
  ChatMessage,
  DiaryEntry,
  Alarm,
  Reminder,
  Note,
} from "@/lib/aura-data"

export type LayoutMode = "expanded" | "hud-ring"

type AuraState = {
  characters: CustomCharacter[]
  spoons: number
  layout: LayoutMode
  messages: Record<string, ChatMessage[]>
  diary: DiaryEntry[]
  alarms: Alarm[]
  reminders: Reminder[]
  notes: Note[]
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
  addMessage: (characterId: string, msg: Omit<ChatMessage, "id" | "timestamp">) => void
  clearMessages: (characterId: string) => void
  addDiaryEntry: (entry: Omit<DiaryEntry, "id" | "date">) => void
  deleteDiaryEntry: (id: string) => void
  addAlarm: (alarm: Omit<Alarm, "id" | "active">) => void
  toggleAlarm: (id: string) => void
  deleteAlarm: (id: string) => void
  addReminder: (reminder: Omit<Reminder, "id" | "completed">) => void
  toggleReminder: (id: string) => void
  deleteReminder: (id: string) => void
  addNote: (note: Omit<Note, "id" | "updatedAt">) => void
  updateNote: (id: string, title: string, content: string) => void
  deleteNote: (id: string) => void
}

const STORAGE_KEY = "aura.store.v1"

const AuraContext = createContext<AuraStore | null>(null)

function readInitial(): AuraState {
  const fallback: AuraState = {
    characters: [],
    spoons: 3,
    layout: "expanded",
    messages: {},
    diary: [],
    alarms: [],
    reminders: [],
    notes: [],
  }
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
      messages:
        parsed.messages && typeof parsed.messages === "object"
          ? (parsed.messages as Record<string, ChatMessage[]>)
          : {},
      diary: Array.isArray(parsed.diary) ? parsed.diary : [],
      alarms: Array.isArray(parsed.alarms) ? parsed.alarms : [],
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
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
    messages: {},
    diary: [],
    alarms: [],
    reminders: [],
    notes: [],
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

  // New message/task helpers
  const addMessage = useCallback((characterId: string, msg: Omit<ChatMessage, "id" | "timestamp">) => {
    const newMsg: ChatMessage = {
      ...msg,
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
    }
    setState((s) => {
      const current = s.messages[characterId] || []
      return {
        ...s,
        messages: {
          ...s.messages,
          [characterId]: [...current, newMsg],
        },
      }
    })
  }, [])

  const clearMessages = useCallback((characterId: string) => {
    setState((s) => {
      const copy = { ...s.messages }
      delete copy[characterId]
      return {
        ...s,
        messages: copy,
      }
    })
  }, [])

  const addDiaryEntry = useCallback((entry: Omit<DiaryEntry, "id" | "date">) => {
    const newEntry: DiaryEntry = {
      ...entry,
      id: `diary-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: Date.now(),
    }
    setState((s) => ({
      ...s,
      diary: [newEntry, ...s.diary],
    }))
  }, [])

  const deleteDiaryEntry = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      diary: s.diary.filter((d) => d.id !== id),
    }))
  }, [])

  const addAlarm = useCallback((alarm: Omit<Alarm, "id" | "active">) => {
    const newAlarm: Alarm = {
      ...alarm,
      id: `alarm-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      active: true,
    }
    setState((s) => ({
      ...s,
      alarms: [newAlarm, ...s.alarms],
    }))
  }, [])

  const toggleAlarm = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      alarms: s.alarms.map((a) => (a.id === id ? { ...a, active: !a.active } : a)),
    }))
  }, [])

  const deleteAlarm = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      alarms: s.alarms.filter((a) => a.id !== id),
    }))
  }, [])

  const addReminder = useCallback((reminder: Omit<Reminder, "id" | "completed">) => {
    const newReminder: Reminder = {
      ...reminder,
      id: `rem-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      completed: false,
    }
    setState((s) => ({
      ...s,
      reminders: [newReminder, ...s.reminders],
    }))
  }, [])

  const toggleReminder = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      reminders: s.reminders.map((r) =>
        r.id === id ? { ...r, completed: !r.completed } : r,
      ),
    }))
  }, [])

  const deleteReminder = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      reminders: s.reminders.filter((r) => r.id !== id),
    }))
  }, [])

  const addNote = useCallback((note: Omit<Note, "id" | "updatedAt">) => {
    const newNote: Note = {
      ...note,
      id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      updatedAt: Date.now(),
    }
    setState((s) => ({
      ...s,
      notes: [newNote, ...s.notes],
    }))
  }, [])

  const updateNote = useCallback((id: string, title: string, content: string) => {
    setState((s) => ({
      ...s,
      notes: s.notes.map((n) =>
        n.id === id ? { ...n, title, content, updatedAt: Date.now() } : n,
      ),
    }))
  }, [])

  const deleteNote = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      notes: s.notes.filter((n) => n.id !== id),
    }))
  }, [])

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
      addMessage,
      clearMessages,
      addDiaryEntry,
      deleteDiaryEntry,
      addAlarm,
      toggleAlarm,
      deleteAlarm,
      addReminder,
      toggleReminder,
      deleteReminder,
      addNote,
      updateNote,
      deleteNote,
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
      addMessage,
      clearMessages,
      addDiaryEntry,
      deleteDiaryEntry,
      addAlarm,
      toggleAlarm,
      deleteAlarm,
      addReminder,
      toggleReminder,
      deleteReminder,
      addNote,
      updateNote,
      deleteNote,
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
