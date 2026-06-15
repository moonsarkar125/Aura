"use client"

import { useRef, useState, useCallback } from "react"

/**
 * Shared interaction for Aura cards.
 * - Tap toggles a soft "selected" state (faint scanline texture).
 * - Long-press (pointer held) also reveals the scanline texture.
 * Avoids bright flashes — purely a low-stimulation, holographic feel.
 */
export function useCardSelect() {
  const [selected, setSelected] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clear = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
  }, [])

  const onPointerDown = useCallback(() => {
    clear()
    timer.current = setTimeout(() => setSelected(true), 350)
  }, [clear])

  const onPointerUp = useCallback(() => {
    clear()
  }, [clear])

  const onClick = useCallback(() => {
    setSelected((s) => !s)
  }, [])

  return {
    selected,
    handlers: {
      onPointerDown,
      onPointerUp,
      onPointerLeave: onPointerUp,
      onClick,
    },
  }
}
