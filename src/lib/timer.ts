import { create } from 'zustand'

interface TimerStore {
  endsAt: number | null
  total: number
  start: (sec: number) => void
  add: (delta: number) => void
  stop: () => void
}

/** Timer de descanso — estado global, não persistido */
export const useTimer = create<TimerStore>((set, get) => ({
  endsAt: null,
  total: 0,
  start: (sec) => set({ endsAt: Date.now() + sec * 1000, total: sec }),
  add: (delta) => {
    const { endsAt, total } = get()
    if (!endsAt) return
    const newEnd = Math.max(Date.now() + 1000, endsAt + delta * 1000)
    set({ endsAt: newEnd, total: Math.max(1, total + delta) })
  },
  stop: () => set({ endsAt: null, total: 0 }),
}))

/** Bipe curto de fim de descanso (WebAudio) */
export function beep() {
  try {
    const Ctx = window.AudioContext ?? (window as any).webkitAudioContext
    const ctx = new Ctx()
    const play = (t0: number, freq: number) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.connect(g)
      g.connect(ctx.destination)
      o.type = 'square'
      o.frequency.value = freq
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35)
      o.start(t0)
      o.stop(t0 + 0.4)
    }
    play(ctx.currentTime, 880)
    play(ctx.currentTime + 0.45, 1174)
  } catch {
    /* áudio bloqueado — silêncio é aceitável */
  }
}
