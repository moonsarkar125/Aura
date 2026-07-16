"use client"

import { useEffect, useRef, useState } from "react"
import {
  X,
  Send,
  Calendar,
  Clock,
  CheckSquare,
  FileText,
  Trash2,
  Plus,
  Check,
  ChevronRight,
  Battery,
  Coffee,
  Edit2,
  Download,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuraStore } from "@/lib/aura-store"
import type { AuraCard, ChatMessage, DiaryEntry, Alarm, Reminder, Note } from "@/lib/aura-data"
import { getSimulatedResponse } from "@/lib/chat-simulation"
import { MarkdownViewer } from "./markdown-viewer"

interface ChatDrawerProps {
  companion: AuraCard | null
  onClose: () => void
}

export function ChatDrawer({ companion, onClose }: ChatDrawerProps) {
  const store = useAuraStore()
  const [activeTab, setActiveTab] = useState<"chat" | "diary" | "alarms" | "reminders" | "notes">("chat")
  const [inputText, setInputText] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Streaming state
  const [streamingText, setStreamingText] = useState("")
  const [isStreaming, setIsStreaming] = useState(false)
  const streamIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Task form states
  const [diaryTitle, setDiaryTitle] = useState("")
  const [diaryContent, setDiaryContent] = useState("")
  const [diaryMood, setDiaryMood] = useState("Calm")

  const [alarmTime, setAlarmTime] = useState("08:00")
  const [alarmLabel, setAlarmLabel] = useState("")
  const [alarmDays, setAlarmDays] = useState<string[]>(["Mon", "Tue", "Wed", "Thu", "Fri"])
  const [editingAlarmId, setEditingAlarmId] = useState<string | null>(null)

  const [reminderText, setReminderText] = useState("")
  const [reminderTime, setReminderTime] = useState("")

  const [noteTitle, setNoteTitle] = useState("")
  const [noteContent, setNoteContent] = useState("")
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)

  const messages = companion ? store.messages[companion.id] || [] : []

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isTyping])

  // Reset tab and states when companion changes
  useEffect(() => {
    if (streamIntervalRef.current) {
      clearInterval(streamIntervalRef.current)
    }
    setStreamingText("")
    setIsStreaming(false)
    setIsTyping(false)

    if (companion) {
      setActiveTab("chat")
      setInputText("")
      // Check if we should initialize with a greeting
      const messagesExist = store.messages[companion.id] && store.messages[companion.id].length > 0
      if (!messagesExist) {
        setIsTyping(true)
        const timer = setTimeout(() => {
          let greeting = "Hello there! How can I help you today?"
          if (companion.kind === "companion") {
            if (companion.id === "aurora") {
              greeting = "Greetings. Take a slow, grounding breath with me. Let's find your focus and keep things calm. How can I support you today?"
            } else if (companion.id === "nova") {
              greeting = "Hey! Let's get energized and crush those goals! What tasks are we conquering first today? Let's go!"
            } else if (companion.id === "luna") {
              greeting = "Hi hi! Positive vibes incoming! 🌸 Let's have a super happy and productive day together! How are you doing?"
            } else if (companion.id === "aether") {
              greeting = "Hello. Analytical systems online. Let's break down your tasks into clean, logical segments. What are we analyzing today?"
            } else if (companion.id === "eclipse") {
              greeting = "Greetings. The shadows hold the strategy. Let's map out your objectives with precision. What is our target today?"
            } else if (companion.id === "elara") {
              greeting = "Hey there! Ready to dig into some mecha genres and log your latest volumes?"
            } else if (companion.id === "kai") {
              greeting = "Hello. Take a deep breath. Let's check in on your energy. How are you feeling?"
            } else if (companion.id === "orion") {
              greeting = "Greetings. The archive is open. What special interests are we documenting today?"
            } else {
              // Custom character greeting
              const custom = store.characters.find((c) => c.id === companion.id)
              if (custom?.greeting) greeting = custom.greeting
            }
          }
          store.addMessage(companion.id, { sender: "companion", text: greeting })
          setIsTyping(false)
        }, 800)
        return () => clearTimeout(timer)
      }
    }
  }, [companion, store.messages, store.characters])

  if (!companion) return null

  const accentColor = companion.kind === "companion" && companion.id ? 
    (store.characters.find(c => c.id === companion.id)?.accent || "#5d3a9b") : "#5d3a9b"

  // Get tasks filtered for this specific companion helper
  const companionDiary = store.diary.filter((d) => d.characterId === companion.id)
  const companionAlarms = store.alarms.filter((a) => a.characterId === companion.id)
  const companionReminders = store.reminders.filter((r) => r.characterId === companion.id)
  const companionNotes = store.notes.filter((n) => n.characterId === companion.id)

  const handleExportChat = () => {
    if (!messages.length) return
    const exportText = messages
      .map((m) => `[${new Date(m.timestamp).toLocaleString()}] ${m.sender === "user" ? "You" : companion.name}: ${m.text}`)
      .join("\n\n")
    const blob = new Blob([exportText], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `aura-chat-${companion.name.toLowerCase()}-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleSendMessage = () => {
    if (!inputText.trim()) return
    if (isStreaming || isTyping) return // prevent double submission while active
    const userText = inputText.trim()
    
    // Add user message to store
    store.addMessage(companion.id, { sender: "user", text: userText })
    setInputText("")
    setIsTyping(true)

    // Simulate reply delay (realistic thinking latency)
    setTimeout(() => {
      setIsTyping(false)
      setIsStreaming(true)

      const replyText = getSimulatedResponse(companion.id, userText, messages)
      const words = replyText.split(" ")
      let currentWordIndex = 0
      setStreamingText("")

      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current)
      }

      streamIntervalRef.current = setInterval(() => {
        if (currentWordIndex >= words.length) {
          if (streamIntervalRef.current) {
            clearInterval(streamIntervalRef.current)
          }
          setIsStreaming(false)
          store.addMessage(companion.id, { sender: "companion", text: replyText })
          setStreamingText("")
        } else {
          setStreamingText((prev) => prev + (currentWordIndex === 0 ? "" : " ") + words[currentWordIndex])
          currentWordIndex++
        }
      }, 30) // 30ms per word for a fast, responsive streaming feel
    }, 1000)
  }

  // Task creators
  const handleAddDiary = (e: React.FormEvent) => {
    e.preventDefault()
    if (!diaryTitle || !diaryContent) return
    store.addDiaryEntry({
      characterId: companion.id,
      title: diaryTitle,
      content: diaryContent,
      mood: diaryMood,
    })
    setDiaryTitle("")
    setDiaryContent("")
    // Add success feedback in chat
    store.addMessage(companion.id, {
      sender: "companion",
      text: `📝 I've logged a new diary entry: "${diaryTitle}" (${diaryMood}).`,
    })
  }

  const handleAddAlarm = (e: React.FormEvent) => {
    e.preventDefault()
    if (!alarmTime) return
    if (editingAlarmId) {
      store.updateAlarm(editingAlarmId, {
        time: alarmTime,
        label: alarmLabel || "Gentle Awakening",
        days: alarmDays,
      })
      setEditingAlarmId(null)
      store.addMessage(companion.id, {
        sender: "companion",
        text: `⏰ Updated somatic alarm to ${alarmTime} on ${alarmDays.join(", ")}.`,
      })
    } else {
      store.addAlarm({
        characterId: companion.id,
        time: alarmTime,
        label: alarmLabel || "Gentle Awakening",
        days: alarmDays,
      })
      store.addMessage(companion.id, {
        sender: "companion",
        text: `⏰ Set an alarm for ${alarmTime} on ${alarmDays.join(", ")}.`,
      })
    }
    setAlarmLabel("")
  }

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault()
    if (!reminderText) return
    store.addReminder({
      characterId: companion.id,
      text: reminderText,
      time: reminderTime || "Today",
    })
    setReminderText("")
    setReminderTime("")
    store.addMessage(companion.id, {
      sender: "companion",
      text: `🔔 Added reminder: "${reminderText}"`,
    })
  }

  const handleAddOrUpdateNote = (e: React.FormEvent) => {
    e.preventDefault()
    if (!noteTitle || !noteContent) return
    if (editingNoteId) {
      store.updateNote(editingNoteId, noteTitle, noteContent)
      setEditingNoteId(null)
      store.addMessage(companion.id, {
        sender: "companion",
        text: `📓 Updated note: "${noteTitle}".`,
      })
    } else {
      store.addNote({
        characterId: companion.id,
        title: noteTitle,
        content: noteContent,
      })
      store.addMessage(companion.id, {
        sender: "companion",
        text: `📓 Saved a new note: "${noteTitle}".`,
      })
    }
    setNoteTitle("")
    setNoteContent("")
  }

  const toggleDay = (day: string) => {
    setAlarmDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    )
  }

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex h-dvh w-full flex-col border-l border-primary/20 bg-background/95 shadow-2xl backdrop-blur-xl transition-all sm:max-w-md md:max-w-lg">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <div
            className="size-3 rounded-full shadow-[0_0_8px_currentColor]"
            style={{ color: accentColor }}
          />
          <div>
            <h2 className="aura-track text-sm font-semibold text-foreground">
              {companion.kind === "companion" ? companion.name : (companion as any).title}
            </h2>
            <p className="text-[10px] text-muted-foreground">
              {companion.kind === "companion" ? companion.role : "Activity node"}
            </p>
          </div>
        </div>

        {/* Energy control */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
            <Coffee className="size-3" /> {store.spoons} Spoons
          </span>
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                onClick={() => store.setSpoons(i)}
                className={cn(
                  "size-2 rounded-full transition-colors",
                  i <= store.spoons
                    ? "bg-primary shadow-[0_0_4px_rgba(176,38,255,0.8)]"
                    : "bg-secondary border border-border"
                )}
                title={`Set energy to ${i} spoons`}
              />
            ))}
          </div>
          <button
            onClick={onClose}
            className="ml-2 rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border bg-secondary/20">
        {[
          { id: "chat", label: "Chat", icon: Send },
          { id: "diary", label: "Diary", icon: Calendar },
          { id: "alarms", label: "Alarms", icon: Clock },
          { id: "reminders", label: "Reminders", icon: CheckSquare },
          { id: "notes", label: "Notes", icon: FileText },
        ].map((t) => {
          const Icon = t.icon
          const isActive = activeTab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={cn(
                "flex-1 py-2 text-center text-xs font-medium border-b-2 flex flex-col items-center gap-1 transition-all duration-300",
                isActive
                  ? "border-primary text-primary bg-primary/5"
                  : "border-transparent text-muted-foreground hover:text-silver"
              )}
            >
              <Icon className="size-3.5" />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          )
        })}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {/* Chat tab */}
        {activeTab === "chat" && (
          <div className="flex flex-col h-full">
            {/* Control header bar */}
            <div className="flex items-center justify-between pb-2 border-b border-border/40 mb-2">
              <span className="text-[9px] text-muted-foreground uppercase font-mono tracking-wider">
                Companion Stream Sync
              </span>
              <div className="flex items-center gap-1.5">
                {messages.length > 0 && (
                  <>
                    <button
                      onClick={handleExportChat}
                      className="flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-secondary/30 text-[9px] text-silver hover:bg-secondary/70 hover:text-foreground transition-all cursor-pointer"
                      title="Export Chat history"
                    >
                      <Download className="size-2.5" />
                      Export
                    </button>
                    <button
                      onClick={() => store.clearMessages(companion.id)}
                      className="flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-secondary/30 text-[9px] text-muted-foreground hover:border-destructive/30 hover:text-destructive hover:bg-destructive/5 transition-all cursor-pointer"
                      title="Clear Chat history"
                    >
                      <Trash2 className="size-2.5" />
                      Clear
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex-1 space-y-3 min-h-0 overflow-y-auto pr-1">
              {messages.map((m) => {
                const isUser = m.sender === "user"
                return (
                  <div
                    key={m.id}
                    className={cn(
                      "flex flex-col max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed transition-all",
                      isUser
                        ? "ml-auto bg-primary/20 border border-primary/30 text-foreground rounded-tr-none"
                        : "mr-auto bg-secondary/80 border border-border text-silver rounded-tl-none"
                    )}
                  >
                    <MarkdownViewer text={m.text} />
                    <span className="mt-1.5 self-end text-[8px] text-muted-foreground font-mono">
                      {new Date(m.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                )
              })}
              {isStreaming && (
                <div className="mr-auto bg-secondary/80 border border-border text-silver rounded-tl-none rounded-2xl p-3 text-xs leading-relaxed max-w-[85%]">
                  <MarkdownViewer text={streamingText} />
                </div>
              )}
              {isTyping && (
                <div className="mr-auto bg-secondary/50 border border-border rounded-2xl rounded-tl-none p-3 text-xs text-muted-foreground flex gap-1.5 items-center">
                  <span className="text-[9px] text-muted-foreground mr-1 animate-pulse font-mono">AI is typing...</span>
                  <span className="size-1.5 rounded-full bg-primary animate-bounce" />
                  <span className="size-1.5 rounded-full bg-primary animate-bounce delay-100" />
                  <span className="size-1.5 rounded-full bg-primary animate-bounce delay-200" />
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-1.5 my-3 pt-2 border-t border-border">
              <button
                onClick={() => setActiveTab("diary")}
                className="flex items-center gap-1.5 rounded-lg bg-secondary/50 border border-border px-2.5 py-1.5 text-[10px] text-silver hover:bg-primary/10 hover:border-primary/40 transition-all text-left"
              >
                <Calendar className="size-3 text-primary" />
                Log Diary entry
              </button>
              <button
                onClick={() => setActiveTab("alarms")}
                className="flex items-center gap-1.5 rounded-lg bg-secondary/50 border border-border px-2.5 py-1.5 text-[10px] text-silver hover:bg-primary/10 hover:border-primary/40 transition-all text-left"
              >
                <Clock className="size-3 text-primary" />
                Set custom Alarm
              </button>
              <button
                onClick={() => setActiveTab("reminders")}
                className="flex items-center gap-1.5 rounded-lg bg-secondary/50 border border-border px-2.5 py-1.5 text-[10px] text-silver hover:bg-primary/10 hover:border-primary/40 transition-all text-left"
              >
                <CheckSquare className="size-3 text-primary" />
                Add Reminder
              </button>
              <button
                onClick={() => setActiveTab("notes")}
                className="flex items-center gap-1.5 rounded-lg bg-secondary/50 border border-border px-2.5 py-1.5 text-[10px] text-silver hover:bg-primary/10 hover:border-primary/40 transition-all text-left"
              >
                <FileText className="size-3 text-primary" />
                Add Note
              </button>
            </div>

            {/* Input Bar */}
            <div className="flex gap-2 pt-2">
              <input
                type="text"
                placeholder={`Chat with ${companion.kind === "companion" ? companion.name : "node"}...`}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                className="flex-1 rounded-xl border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/60"
              />
              <button
                onClick={handleSendMessage}
                className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/80 transition-colors"
              >
                <Send className="size-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Diary tab */}
        {activeTab === "diary" && (
          <div className="space-y-4">
            <form onSubmit={handleAddDiary} className="space-y-3 bg-secondary/30 border border-border rounded-xl p-3">
              <h3 className="text-xs font-semibold text-foreground">Log New Entry</h3>
              <input
                type="text"
                placeholder="Entry Title (e.g. Daily Reflection)"
                value={diaryTitle}
                onChange={(e) => setDiaryTitle(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
                required
              />
              <textarea
                placeholder="What is on your mind? Thoughts, hyperfixations..."
                value={diaryContent}
                onChange={(e) => setDiaryContent(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 resize-none"
                required
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1">
                  {["Calm", "Energetic", "Tired", "Overwhelmed"].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDiaryMood(m)}
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[9px] border transition-all",
                        diaryMood === m
                          ? "border-primary bg-primary/20 text-primary"
                          : "border-border text-muted-foreground bg-background hover:border-primary/40"
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/80 transition-colors"
                >
                  Log Entry
                </button>
              </div>
            </form>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Previous Entries</h3>
              {companionDiary.length === 0 ? (
                <p className="text-[11px] text-muted-foreground italic">No diary logs for this companion yet.</p>
              ) : (
                companionDiary.map((entry) => (
                  <div key={entry.id} className="relative bg-secondary/10 border border-border rounded-xl p-3 space-y-1 group">
                    <button
                      onClick={() => store.deleteDiaryEntry(entry.id)}
                      className="absolute top-2 right-2 p-1 text-muted-foreground hover:text-destructive rounded-md hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] text-primary font-semibold uppercase">{entry.mood || "Neutral"}</span>
                      <span className="text-[9px] text-muted-foreground font-mono">
                        {new Date(entry.date).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-foreground">{entry.title}</h4>
                    <p className="text-xs text-silver leading-relaxed whitespace-pre-wrap">{entry.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Alarms tab */}
        {activeTab === "alarms" && (
          <div className="space-y-4">
            <form onSubmit={handleAddAlarm} className="space-y-3 bg-secondary/30 border border-border rounded-xl p-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-foreground">
                  {editingAlarmId ? "Edit Somatic Alarm" : "Set Somatic Alarm"}
                </h3>
                {editingAlarmId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAlarmId(null)
                      setAlarmTime("08:00")
                      setAlarmLabel("")
                      setAlarmDays(["Mon", "Tue", "Wed", "Thu", "Fri"])
                    }}
                    className="text-[9px] text-muted-foreground hover:text-foreground underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="time"
                  value={alarmTime}
                  onChange={(e) => setAlarmTime(e.target.value)}
                  className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary/60 font-mono"
                  required
                />
                <input
                  type="text"
                  placeholder="Alarm label (e.g. Grounding check-in)"
                  value={alarmLabel}
                  onChange={(e) => setAlarmLabel(e.target.value)}
                  className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
                />
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setAlarmDays(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])}
                  className="px-2 py-0.5 border border-border rounded text-[9px] text-silver hover:bg-secondary/40 cursor-pointer"
                >
                  Daily
                </button>
                <button
                  type="button"
                  onClick={() => setAlarmDays(["Mon", "Tue", "Wed", "Thu", "Fri"])}
                  className="px-2 py-0.5 border border-border rounded text-[9px] text-silver hover:bg-secondary/40 cursor-pointer"
                >
                  Weekdays
                </button>
                <button
                  type="button"
                  onClick={() => setAlarmDays(["Sat", "Sun"])}
                  className="px-2 py-0.5 border border-border rounded text-[9px] text-silver hover:bg-secondary/40 cursor-pointer"
                >
                  Weekends
                </button>
              </div>

              <div className="flex flex-wrap gap-1">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => {
                  const selected = alarmDays.includes(day)
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={cn(
                        "flex-1 py-1 rounded border text-[9px] transition-all font-semibold cursor-pointer",
                        selected
                          ? "border-primary bg-primary/20 text-primary"
                          : "border-border text-muted-foreground bg-background hover:border-primary/45"
                      )}
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/80 transition-colors cursor-pointer"
                >
                  {editingAlarmId ? "Save Alarm" : "Create Alarm"}
                </button>
              </div>
            </form>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Alarms</h3>
              {companionAlarms.length === 0 ? (
                <p className="text-[11px] text-muted-foreground italic">No alarms set for this companion.</p>
              ) : (
                companionAlarms.map((alarm) => (
                  <div
                    key={alarm.id}
                    className={cn(
                      "flex items-center justify-between bg-secondary/15 border rounded-xl p-3 transition-all",
                      alarm.active ? "border-primary/30 bg-primary/5" : "border-border"
                    )}
                  >
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-base font-bold text-foreground">{alarm.time}</span>
                        <span className="text-[10px] text-silver font-semibold">{alarm.label}</span>
                      </div>
                      <p className="text-[9px] text-muted-foreground">{alarm.days.length === 7 ? "Daily" : alarm.days.length === 0 ? "Once" : alarm.days.join(", ")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingAlarmId(alarm.id)
                          setAlarmTime(alarm.time)
                          setAlarmLabel(alarm.label)
                          setAlarmDays(alarm.days)
                        }}
                        className="p-1 text-muted-foreground hover:text-primary rounded-md hover:bg-primary/10 transition-colors cursor-pointer"
                        title="Edit alarm"
                      >
                        <Edit2 className="size-3.5" />
                      </button>
                      <button
                        onClick={() => store.toggleAlarm(alarm.id)}
                        className={cn(
                          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                          alarm.active ? "bg-primary" : "bg-secondary border-border"
                        )}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block size-4 transform rounded-full bg-foreground shadow ring-0 transition duration-200 ease-in-out",
                            alarm.active ? "translate-x-4" : "translate-x-0"
                          )}
                        />
                      </button>
                      <button
                        onClick={() => store.deleteAlarm(alarm.id)}
                        className="p-1 text-muted-foreground hover:text-destructive rounded-md hover:bg-destructive/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Reminders tab */}
        {activeTab === "reminders" && (
          <div className="space-y-4">
            <form onSubmit={handleAddReminder} className="space-y-3 bg-secondary/30 border border-border rounded-xl p-3">
              <h3 className="text-xs font-semibold text-foreground">Add Calm Reminder</h3>
              <div className="flex flex-col gap-2">
                <input
                  type="text"
                  placeholder="What should I remind you?"
                  value={reminderText}
                  onChange={(e) => setReminderText(e.target.value)}
                  className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
                  required
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Time description (e.g. In 2 hours, 3 PM)"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-primary px-4 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/80 transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Reminders Checklist</h3>
              {companionReminders.length === 0 ? (
                <p className="text-[11px] text-muted-foreground italic">All caught up! No reminders.</p>
              ) : (
                <ul className="space-y-1.5">
                  {companionReminders.map((rem) => (
                    <li
                      key={rem.id}
                      className="flex items-center justify-between bg-secondary/10 border border-border rounded-xl p-2.5 hover:border-primary/20 transition-all"
                    >
                      <button
                        onClick={() => store.toggleReminder(rem.id)}
                        className="flex items-center gap-2.5 text-left"
                      >
                        <span
                          className={cn(
                            "grid size-4 shrink-0 place-items-center rounded-md border transition-all duration-200",
                            rem.completed
                              ? "border-primary bg-primary/20 text-primary"
                              : "border-border text-transparent"
                          )}
                        >
                          <Check className="size-3" />
                        </span>
                        <div>
                          <span
                            className={cn(
                              "text-xs block",
                              rem.completed ? "text-primary/70 line-through" : "text-foreground"
                            )}
                          >
                            {rem.text}
                          </span>
                          <span className="text-[9px] text-muted-foreground font-mono">{rem.time}</span>
                        </div>
                      </button>
                      <button
                        onClick={() => store.deleteReminder(rem.id)}
                        className="p-1 text-muted-foreground hover:text-destructive rounded-md hover:bg-destructive/10 transition-colors"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Notes tab */}
        {activeTab === "notes" && (
          <div className="space-y-4">
            <form onSubmit={handleAddOrUpdateNote} className="space-y-3 bg-secondary/30 border border-border rounded-xl p-3">
              <h3 className="text-xs font-semibold text-foreground">
                {editingNoteId ? "Edit Note" : "Save Note / Info-Dump"}
              </h3>
              <input
                type="text"
                placeholder="Note Title"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
                required
              />
              <textarea
                placeholder="Dump your details, thoughts, or information here..."
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                rows={4}
                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 resize-none font-sans"
                required
              />
              <div className="flex justify-end gap-2">
                {editingNoteId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(null)
                      setNoteTitle("")
                      setNoteContent("")
                    }}
                    className="rounded-lg border border-border px-3 py-1 text-xs text-silver hover:bg-secondary transition-colors"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-4 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/80 transition-colors"
                >
                  {editingNoteId ? "Save Changes" : "Save Note"}
                </button>
              </div>
            </form>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Saved Notes</h3>
              {companionNotes.length === 0 ? (
                <p className="text-[11px] text-muted-foreground italic">No notes archived with this companion yet.</p>
              ) : (
                companionNotes.map((note) => (
                  <div
                    key={note.id}
                    onClick={() => {
                      setEditingNoteId(note.id)
                      setNoteTitle(note.title)
                      setNoteContent(note.content)
                    }}
                    className="bg-secondary/15 border border-border hover:border-primary/30 rounded-xl p-3 cursor-pointer transition-all relative group"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        store.deleteNote(note.id)
                        if (editingNoteId === note.id) {
                          setEditingNoteId(null)
                          setNoteTitle("")
                          setNoteContent("")
                        }
                      }}
                      className="absolute top-3 right-3 p-1 text-muted-foreground hover:text-destructive rounded-md hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-foreground">{note.title}</h4>
                      <span className="text-[9px] text-muted-foreground font-mono">
                        {new Date(note.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-silver leading-relaxed mt-1 line-clamp-3 whitespace-pre-wrap">
                      {note.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
