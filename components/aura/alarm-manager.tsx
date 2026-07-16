"use client"

import React, { useEffect, useRef, useState } from "react"
import { useAuraStore } from "@/lib/aura-store"
import type { Alarm } from "@/lib/aura-data"
import { startAlarmChime, stopAlarmChime } from "@/lib/sound-generator"
import { Bell, Clock, X } from "lucide-react"

export function AlarmManager() {
  const store = useAuraStore()
  const [ringingAlarm, setRingingAlarm] = useState<Alarm | null>(null)
  const lastTriggered = useRef<Record<string, number>>({})

  // Request notification permissions
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission()
      }
    }
  }, [])

  // Alarm ticking check
  useEffect(() => {
    if (!store.ready) return

    const checkAlarms = () => {
      const now = new Date()
      const currentHM = now.toTimeString().substring(0, 5) // "HH:MM"
      const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
      const currentDay = daysOfWeek[now.getDay()]
      const nowTime = now.getTime()

      store.alarms.forEach((alarm) => {
        if (!alarm.active) return

        const alarmId = alarm.id
        const lastTriggerTime = lastTriggered.current[alarmId] || 0
        const isSnoozed = (alarm as any).snoozedUntil !== undefined

        if (isSnoozed) {
          const snoozeTime = (alarm as any).snoozedUntil
          // If snooze time reached and hasn't been triggered in the last 60 seconds
          if (nowTime >= snoozeTime && nowTime - lastTriggerTime > 60000) {
            triggerAlarm(alarm)
          }
        } else {
          // Normal alarm check: matches HH:MM and (either no days chosen, or contains current day)
          const matchesTime = currentHM === alarm.time
          const matchesDay = alarm.days.length === 0 || alarm.days.includes(currentDay)

          if (matchesTime && matchesDay && nowTime - lastTriggerTime > 60000) {
            triggerAlarm(alarm)
          }
        }
      })
    }

    const triggerAlarm = (alarm: Alarm) => {
      lastTriggered.current[alarm.id] = Date.now()
      setRingingAlarm(alarm)
      startAlarmChime()

      // Show Browser Notification
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        const charName = store.characters.find(c => c.id === alarm.characterId)?.name || "Companion"
        new Notification(`Alarm: ${alarm.label}`, {
          body: `Your companion ${charName} says it's time!`,
          icon: "/icon.svg",
        })
      }
    }

    const interval = setInterval(checkAlarms, 1000)
    return () => clearInterval(interval)
  }, [store.ready, store.alarms, store.characters])

  const handleDismiss = () => {
    if (!ringingAlarm) return
    stopAlarmChime()
    
    // Clear snooze state and reset active if not recurring
    store.updateAlarm(ringingAlarm.id, {
      active: ringingAlarm.days.length > 0, // deactivate if one-time alarm
      snoozedUntil: undefined,
    } as any)

    setRingingAlarm(null)
  }

  const handleSnooze = (minutes: number) => {
    if (!ringingAlarm) return
    stopAlarmChime()

    const snoozeTimestamp = Date.now() + minutes * 60 * 1000
    store.updateAlarm(ringingAlarm.id, {
      snoozedUntil: snoozeTimestamp,
    } as any)

    setRingingAlarm(null)
  }

  if (!ringingAlarm) return null

  // Get character associated
  const char = store.characters.find(c => c.id === ringingAlarm.characterId)
  const charName = char?.name || "Aura Companion"
  const accentColor = char?.accent || "#5d3a9b"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-md animate-in fade-in duration-300">
      <div 
        className="aura-glass w-full max-w-sm overflow-hidden rounded-3xl border bg-[#140a22]/95 shadow-2xl p-6 text-center space-y-6"
        style={{ borderColor: accentColor }}
      >
        {/* Animated Alarm Icon */}
        <div className="flex justify-center">
          <div 
            className="size-16 rounded-full flex items-center justify-center border animate-bounce"
            style={{ 
              borderColor: accentColor,
              boxShadow: `0 0 20px ${accentColor}44`,
              color: accentColor
            }}
          >
            <Bell className="size-8" />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: accentColor }}>
            Alarm Somatic Alert
          </p>
          <h2 className="aura-track text-xl font-bold text-foreground">
            {ringingAlarm.time}
          </h2>
          <p className="text-sm text-foreground/80 font-medium">
            {ringingAlarm.label}
          </p>
          <p className="text-xs text-muted-foreground">
            Signaled by {charName}
          </p>
        </div>

        {/* Action buttons */}
        <div className="space-y-2.5 pt-2">
          <button
            onClick={handleDismiss}
            className="w-full py-2.5 rounded-xl font-bold text-xs bg-primary text-primary-foreground hover:bg-primary/80 transition-colors shadow-lg flex items-center justify-center gap-2"
            style={{ 
              backgroundColor: accentColor,
              boxShadow: `0 0 15px ${accentColor}33`
            }}
          >
            <X className="size-4" />
            Dismiss Alarm
          </button>

          <div className="grid grid-cols-3 gap-2">
            {[5, 10, 15].map((m) => (
              <button
                key={m}
                onClick={() => handleSnooze(m)}
                className="py-2 border border-border rounded-xl text-[10px] font-semibold text-silver hover:bg-secondary/40 hover:border-primary/40 transition-all flex flex-col items-center justify-center gap-0.5"
              >
                <Clock className="size-3" />
                <span>{m} min</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
