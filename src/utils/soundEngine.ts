const MUTE_STORAGE_KEY = 'venn-dive-muted'

// C5, E5, G5, B5, C6 rising harmonic chime frequencies (Hz)
const LOCK_NOTES_HZ = [523.25, 659.25, 783.99, 987.77, 1046.5] as const

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext
}

let sharedAudioContext: AudioContext | null = null
let hasUnlockedBuffer = false

function readInitialMute(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

let mutedState: boolean = readInitialMute()

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (sharedAudioContext) return sharedAudioContext

  try {
    const AudioCtx = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext
    if (!AudioCtx) return null
    sharedAudioContext = new AudioCtx()
    return sharedAudioContext
  } catch {
    return null
  }
}

function safeVibrate(pattern: number | number[]): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate(pattern)
  } catch {
    // Ignore on browsers/environments without vibration support
  }
}

/**
 * Safely unlocks Web Audio on the first user gesture.
 */
export function unlockAudio(): void {
  const ctx = getAudioContext()
  if (!ctx) return

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
    }
    if (!hasUnlockedBuffer) {
      const buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(ctx.destination)
      source.start(0)
      hasUnlockedBuffer = true
    }
  } catch {
    // Audio unlock failed silently (browser policy or unsupported device)
  }
}

export function isSoundMuted(): boolean {
  return mutedState
}

export function setSoundMuted(nextMuted: boolean): void {
  mutedState = nextMuted
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, String(nextMuted))
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
  if (!nextMuted) {
    unlockAudio()
  }
}

export function toggleSoundMuted(): boolean {
  setSoundMuted(!mutedState)
  return mutedState
}

function playTone(
  ctx: AudioContext,
  options: {
    freq: number
    endFreq?: number
    type: OscillatorType
    startOffset?: number
    duration: number
    gainPeak: number
    lowpassHz?: number
  },
): void {
  const now = ctx.currentTime + (options.startOffset ?? 0)
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = options.type
  osc.frequency.setValueAtTime(options.freq, now)
  if (options.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.endFreq), now + options.duration)
  }

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(options.gainPeak, now + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + options.duration)

  if (options.lowpassHz !== undefined) {
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(options.lowpassHz, now)
    osc.connect(filter)
    filter.connect(gain)
  } else {
    osc.connect(gain)
  }

  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + options.duration + 0.02)
}

/**
 * Soft editorial clock tick for the final 5 seconds of a round countdown.
 */
export function playTimerTick(): void {
  if (mutedState) return

  const ctx = getAudioContext()
  if (!ctx) return

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
    }
    playTone(ctx, {
      freq: 880,
      endFreq: 420,
      type: 'triangle',
      duration: 0.042,
      gainPeak: 0.045,
      lowpassHz: 1800,
    })
  } catch {
    // Ignore synth errors
  }
}

/**
 * Rising harmonic chime for each sequentially locked circle.
 */
export function playCircleLock(index: number): void {
  safeVibrate(15)
  if (mutedState) return

  const ctx = getAudioContext()
  if (!ctx) return

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
    }
    const freq = LOCK_NOTES_HZ[Math.min(Math.max(0, index), LOCK_NOTES_HZ.length - 1)]
    playTone(ctx, {
      freq,
      type: 'sine',
      duration: 0.28,
      gainPeak: 0.13,
    })
    playTone(ctx, {
      freq: freq * 2,
      type: 'triangle',
      duration: 0.18,
      gainPeak: 0.028,
    })
  } catch {
    // Ignore synth errors
  }
}

/**
 * Soft, muted low thud when a circle rejects the answer.
 */
export function playCircleFail(): void {
  safeVibrate(40)
  if (mutedState) return

  const ctx = getAudioContext()
  if (!ctx) return

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
    }
    playTone(ctx, {
      freq: 145,
      endFreq: 62,
      type: 'triangle',
      duration: 0.19,
      gainPeak: 0.18,
      lowpassHz: 280,
    })
  } catch {
    // Ignore synth errors
  }
}

/**
 * Crisp celebratory chord + shimmer for <5% rare hits or Round 5 Vault cracks.
 */
export function playVaultCrack(): void {
  safeVibrate([25, 45, 35])
  if (mutedState) return

  const ctx = getAudioContext()
  if (!ctx) return

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
    }
    const chord = [523.25, 659.25, 783.99, 987.77, 1174.66] // Cmaj9 shimmer
    chord.forEach((freq, idx) => {
      playTone(ctx, {
        freq,
        type: 'sine',
        startOffset: idx * 0.038,
        duration: 0.52,
        gainPeak: 0.09,
      })
    })
    // Crisp high transient sparkle click
    playTone(ctx, {
      freq: 1760,
      endFreq: 2637,
      type: 'triangle',
      startOffset: 0.02,
      duration: 0.09,
      gainPeak: 0.055,
    })
  } catch {
    // Ignore synth errors
  }
}

/**
 * Playful retro two-tone "busted" blip for Hivemind traps.
 */
export function playHivemind(): void {
  safeVibrate([18, 30, 18])
  if (mutedState) return

  const ctx = getAudioContext()
  if (!ctx) return

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
    }
    playTone(ctx, {
      freq: 659.25, // E5
      type: 'square',
      startOffset: 0,
      duration: 0.085,
      gainPeak: 0.06,
      lowpassHz: 1700,
    })
    playTone(ctx, {
      freq: 440, // A4
      endFreq: 370,
      type: 'square',
      startOffset: 0.09,
      duration: 0.16,
      gainPeak: 0.065,
      lowpassHz: 1500,
    })
  } catch {
    // Ignore synth errors
  }
}
