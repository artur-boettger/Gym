import type { Exercise, PlanExercise, Session, SetLog } from './types'

/** 1RM estimado — fórmula de Epley (válida até ~12 reps) */
export const epley = (weight: number, reps: number) =>
  reps <= 1 ? weight : Math.round(weight * (1 + reps / 30) * 10) / 10

export const sessionVolume = (s: Session) =>
  s.logs.reduce((acc, l) => acc + l.sets.reduce((a, st) => a + (st.done ? st.weight * st.reps : 0), 0), 0)

export const sessionSetsDone = (s: Session) =>
  s.logs.reduce((acc, l) => acc + l.sets.filter((st) => st.done).length, 0)

export interface HistPoint {
  dateISO: string
  top: number
  e1rm: number
  vol: number
  sets: SetLog[]
}

/** Histórico de um exercício, ordenado do mais antigo ao mais recente */
export function exerciseHistory(sessions: Session[], exId: string): HistPoint[] {
  return sessions
    .filter((s) => s.logs.some((l) => l.exerciseId === exId && l.sets.some((st) => st.done && st.weight > 0)))
    .sort((a, b) => a.dateISO.localeCompare(b.dateISO))
    .map((s) => {
      const sets = s.logs.find((l) => l.exerciseId === exId)!.sets.filter((st) => st.done && st.weight > 0)
      return {
        dateISO: s.dateISO,
        top: Math.max(...sets.map((st) => st.weight)),
        e1rm: Math.max(...sets.map((st) => epley(st.weight, st.reps))),
        vol: sets.reduce((a, st) => a + st.weight * st.reps, 0),
        sets,
      }
    })
}

export const bestE1rm = (sessions: Session[], exId: string) => {
  const h = exerciseHistory(sessions, exId)
  return h.length ? Math.max(...h.map((p) => p.e1rm)) : 0
}

export interface Suggestion {
  weight: number
  reps: number
  kind: 'start' | 'up' | 'hold'
  hint: string
}

/**
 * Progressão dupla: fechou o topo da faixa de reps em todas as séries →
 * sobe a carga e volta ao piso da faixa; senão, mantém a carga e busca mais reps.
 */
export function suggestNext(ex: Exercise, pe: PlanExercise, sessions: Session[]): Suggestion {
  const h = exerciseHistory(sessions, ex.id)
  if (!h.length) {
    return {
      weight: 0,
      reps: pe.repMin,
      kind: 'start',
      hint: `Primeira vez — encontre uma carga desafiadora para ${pe.repMin}–${pe.repMax} reps.`,
    }
  }
  const last = h[h.length - 1]
  const allAtTop = last.sets.every((s) => s.reps >= pe.repMax)
  if (allAtTop && ex.inc > 0) {
    const next = round2(last.top + ex.inc)
    return {
      weight: next,
      reps: pe.repMin,
      kind: 'up',
      hint: `Você fechou ${pe.repMax} reps em tudo. Hora de subir: ${fmtKg(next)}.`,
    }
  }
  const bestReps = Math.max(...last.sets.map((s) => s.reps))
  return {
    weight: last.top,
    reps: Math.min(pe.repMax, bestReps + 1),
    kind: 'hold',
    hint: `Mantenha ${fmtKg(last.top)} e tente passar de ${bestReps} reps.`,
  }
}

export interface PrEvent {
  exerciseId: string
  dateISO: string
  e1rm: number
  weight: number
  reps: number
}

/** Eventos de PR (melhora do 1RM estimado vs. todo o histórico anterior), mais recentes primeiro */
export function prEvents(sessions: Session[]): PrEvent[] {
  const sorted = [...sessions].sort((a, b) => a.dateISO.localeCompare(b.dateISO))
  const best: Record<string, number> = {}
  const out: PrEvent[] = []
  for (const s of sorted) {
    for (const l of s.logs) {
      const sets = l.sets.filter((st) => st.done && st.weight > 0)
      if (!sets.length) continue
      const top = sets.reduce((m, st) => (epley(st.weight, st.reps) > epley(m.weight, m.reps) ? st : m))
      const e = epley(top.weight, top.reps)
      if (e > (best[l.exerciseId] ?? 0)) {
        if (best[l.exerciseId] !== undefined) {
          out.push({ exerciseId: l.exerciseId, dateISO: s.dateISO, e1rm: e, weight: top.weight, reps: top.reps })
        }
        best[l.exerciseId] = e
      }
    }
  }
  return out.reverse()
}

/** Volume total por semana (últimas `weeks` semanas, seg–dom), da mais antiga à atual */
export function weeklyVolume(sessions: Session[], weeks = 8): { label: string; value: number }[] {
  const monday = (d: Date) => {
    const x = new Date(d)
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
    x.setHours(0, 0, 0, 0)
    return x
  }
  const cur = monday(new Date())
  const out: { label: string; value: number }[] = []
  for (let w = weeks - 1; w >= 0; w--) {
    const ws = new Date(cur)
    ws.setDate(ws.getDate() - w * 7)
    const we = new Date(ws)
    we.setDate(we.getDate() + 7)
    const value = sessions
      .filter((s) => {
        const t = new Date(s.dateISO)
        return t >= ws && t < we
      })
      .reduce((a, s) => a + sessionVolume(s), 0)
    out.push({ label: ws.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), value })
  }
  return out
}

/** Índices dos dias da semana treinados nesta semana (0 = segunda … 6 = domingo) */
export function trainedWeekdays(sessions: Session[]): Set<number> {
  const monday = new Date()
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  monday.setHours(0, 0, 0, 0)
  const out = new Set<number>()
  for (const s of sessions) {
    const t = new Date(s.dateISO)
    if (t >= monday) out.add((t.getDay() + 6) % 7)
  }
  return out
}

export const round2 = (n: number) => Math.round(n * 100) / 100

// ── Formatação pt-BR ───────────────────────────────────────
export const fmtNum = (n: number, dec = 1) =>
  n.toLocaleString('pt-BR', { maximumFractionDigits: dec })

export const fmtKg = (n: number) => `${fmtNum(n)} kg`

/** Volume grande em toneladas quando ≥ 1000 kg */
export const fmtVol = (n: number) =>
  n >= 1000 ? `${fmtNum(n / 1000)} t` : `${fmtNum(n, 0)} kg`

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })

export function relDays(iso: string): string {
  const d = new Date(iso)
  d.setHours(0, 0, 0, 0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = Math.round((today.getTime() - d.getTime()) / 86400000)
  if (diff <= 0) return 'hoje'
  if (diff === 1) return 'ontem'
  return `há ${diff} dias`
}
