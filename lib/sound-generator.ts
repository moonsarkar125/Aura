"use client"

class RainGenerator {
  private ctx: AudioContext | null = null
  private source: ScriptProcessorNode | null = null
  private filter: BiquadFilterNode | null = null
  private gainNode: GainNode | null = null

  start() {
    if (typeof window === "undefined") return
    if (this.ctx) return
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioContextClass) return

    try {
      this.ctx = new AudioContextClass()
      this.gainNode = this.ctx.createGain()
      this.gainNode.gain.setValueAtTime(0.1, this.ctx.currentTime)

      this.filter = this.ctx.createBiquadFilter()
      this.filter.type = "lowpass"
      this.filter.frequency.setValueAtTime(450, this.ctx.currentTime)

      const bufferSize = 4096
      this.source = this.ctx.createScriptProcessor(bufferSize, 1, 1)

      let lastOut = 0.0
      this.source.onaudioprocess = (e) => {
        const output = e.outputBuffer.getChannelData(0)
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1
          // Brown noise formula
          output[i] = (lastOut + 0.02 * white) / 1.02
          lastOut = output[i]
          output[i] *= 3.5 // Volume boost
        }
      }

      this.source.connect(this.filter)
      this.filter.connect(this.gainNode)
      this.gainNode.connect(this.ctx.destination)
    } catch (e) {
      console.error("Failed to start rain sounds:", e)
    }
  }

  stop() {
    try {
      if (this.source) {
        this.source.disconnect()
        this.source = null
      }
      if (this.filter) {
        this.filter.disconnect()
        this.filter = null
      }
      if (this.gainNode) {
        this.gainNode.disconnect()
        this.gainNode = null
      }
      if (this.ctx) {
        this.ctx.close()
        this.ctx = null
      }
    } catch {}
  }

  setVolume(vol: number) {
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setValueAtTime(vol * 0.25, this.ctx.currentTime)
    }
  }
}

class LofiGenerator {
  private ctx: AudioContext | null = null
  private gainNode: GainNode | null = null
  private intervalId: any = null

  start() {
    if (typeof window === "undefined") return
    if (this.ctx) return
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioContextClass) return

    try {
      this.ctx = new AudioContextClass()
      this.gainNode = this.ctx.createGain()
      this.gainNode.gain.setValueAtTime(0.06, this.ctx.currentTime)
      this.gainNode.connect(this.ctx.destination)

      // Cmaj7 -> Am7 -> Fmaj7 -> G7
      const chords = [
        [261.63, 329.63, 392.00, 493.88], // Cmaj7 (C4, E4, G4, B4)
        [220.00, 261.63, 329.63, 392.00], // Am7   (A3, C4, E4, G4)
        [174.61, 220.00, 261.63, 329.63], // Fmaj7 (F3, A3, C4, E4)
        [196.00, 246.94, 293.66, 349.23], // G7    (G3, B3, D4, F4)
      ]

      let chordIdx = 0

      const playNextChord = () => {
        if (!this.ctx || !this.gainNode) return
        const now = this.ctx.currentTime
        const chord = chords[chordIdx]
        chordIdx = (chordIdx + 1) % chords.length

        chord.forEach((freq, i) => {
          if (!this.ctx || !this.gainNode) return
          const osc = this.ctx.createOscillator()
          const gain = this.ctx.createGain()

          osc.type = "sine"
          // Detune slightly for lush analog quality
          osc.frequency.setValueAtTime(freq + (Math.random() * 1.5 - 0.75), now)

          gain.gain.setValueAtTime(0, now)
          gain.gain.linearRampToValueAtTime(0.04, now + 1.5 + i * 0.1)
          gain.gain.setValueAtTime(0.04, now + 4.5)
          gain.gain.exponentialRampToValueAtTime(0.001, now + 7.5)

          osc.connect(gain)
          gain.connect(this.gainNode)
          osc.start(now)
          osc.stop(now + 8)
        })
      }

      playNextChord()
      this.intervalId = setInterval(playNextChord, 6000)
    } catch (e) {
      console.error("Failed to start lo-fi generator:", e)
    }
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    try {
      if (this.gainNode) {
        this.gainNode.disconnect()
        this.gainNode = null
      }
      if (this.ctx) {
        this.ctx.close()
        this.ctx = null
      }
    } catch {}
  }

  setVolume(vol: number) {
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setValueAtTime(vol * 0.12, this.ctx.currentTime)
    }
  }
}

class AlarmChime {
  private ctx: AudioContext | null = null
  private intervalId: any = null

  start() {
    if (typeof window === "undefined") return
    if (this.ctx) return
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioContextClass) return

    try {
      this.ctx = new AudioContextClass()

      const playChime = () => {
        if (!this.ctx) return
        const now = this.ctx.currentTime

        // High sweet digital chime
        const osc1 = this.ctx.createOscillator()
        const gain1 = this.ctx.createGain()
        osc1.type = "sine"
        osc1.frequency.setValueAtTime(880, now)
        osc1.frequency.exponentialRampToValueAtTime(1320, now + 0.15)
        
        gain1.gain.setValueAtTime(0.25, now)
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4)
        osc1.connect(gain1)
        gain1.connect(this.ctx.destination)
        osc1.start(now)
        osc1.stop(now + 0.5)

        const osc2 = this.ctx.createOscillator()
        const gain2 = this.ctx.createGain()
        osc2.type = "triangle"
        osc2.frequency.setValueAtTime(1046.5, now + 0.2)
        osc2.frequency.exponentialRampToValueAtTime(1568, now + 0.35)
        
        gain2.gain.setValueAtTime(0.12, now + 0.2)
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.6)
        osc2.connect(gain2)
        gain2.connect(this.ctx.destination)
        osc2.start(now + 0.2)
        osc2.stop(now + 0.7)
      }

      playChime()
      this.intervalId = setInterval(playChime, 1500)
    } catch (e) {
      console.error("Failed to start alarm sound:", e)
    }
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    if (this.ctx) {
      try {
        this.ctx.close()
      } catch {}
      this.ctx = null
    }
  }
}

// Singletons
const rain = new RainGenerator()
const lofi = new LofiGenerator()
const alarm = new AlarmChime()

export function startRainSound(vol: number = 0.5) {
  rain.start()
  rain.setVolume(vol)
}

export function stopRainSound() {
  rain.stop()
}

export function setRainVolume(vol: number) {
  rain.setVolume(vol)
}

export function startLofiMusic(vol: number = 0.5) {
  lofi.start()
  lofi.setVolume(vol)
}

export function stopLofiMusic() {
  lofi.stop()
}

export function setLofiVolume(vol: number) {
  lofi.setVolume(vol)
}

export function startAlarmChime() {
  alarm.start()
}

export function stopAlarmChime() {
  alarm.stop()
}

// Event Sound Effects
export function playLevelUpSound() {
  if (typeof window === "undefined") return
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
  if (!AudioContextClass) return

  try {
    const ctx = new AudioContextClass()
    const now = ctx.currentTime
    
    // Retro level up scale (arpeggio)
    const notes = [523.25, 659.25, 783.99, 1046.5] // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      
      osc.type = "sine"
      osc.frequency.setValueAtTime(freq, now + idx * 0.08)
      
      gain.gain.setValueAtTime(0, now + idx * 0.08)
      gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.08 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.3)
      
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + idx * 0.08)
      osc.stop(now + idx * 0.08 + 0.4)
    })
  } catch {}
}

export function playUIChime() {
  if (typeof window === "undefined") return
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
  if (!AudioContextClass) return

  try {
    const ctx = new AudioContextClass()
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = "sine"
    osc.frequency.setValueAtTime(1200, now)
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.1)

    gain.gain.setValueAtTime(0.08, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.15)
  } catch {}
}
