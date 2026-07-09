import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ActiveSession, ExerciseLog, Plan, Session, SetLog } from './types'
import { EXERCISES, exerciseById } from './exercises'
import { bestE1rm, epley, round2, suggestNext } from './calc'

// ── Planos padrão (split ABC — empurrar / puxar / pernas) ──
export const DEFAULT_PLANS: Plan[] = [
  {
    id: 'plan-a',
    nome: 'Treino A',
    foco: 'Peito, Ombros & Tríceps',
    cor: '#ceff00',
    exercises: [
      { exerciseId: 'supino-reto', sets: 4, repMin: 6, repMax: 10, restSec: 180 },
      { exerciseId: 'supino-inclinado-halteres', sets: 3, repMin: 8, repMax: 12, restSec: 120 },
      { exerciseId: 'crossover', sets: 3, repMin: 10, repMax: 15, restSec: 90 },
      { exerciseId: 'desenvolvimento-halteres', sets: 3, repMin: 8, repMax: 12, restSec: 120 },
      { exerciseId: 'elevacao-lateral', sets: 4, repMin: 10, repMax: 15, restSec: 60 },
      { exerciseId: 'triceps-corda', sets: 3, repMin: 10, repMax: 15, restSec: 60 },
      { exerciseId: 'triceps-testa', sets: 3, repMin: 8, repMax: 12, restSec: 90 },
    ],
  },
  {
    id: 'plan-b',
    nome: 'Treino B',
    foco: 'Costas & Bíceps',
    cor: '#ffb03a',
    exercises: [
      { exerciseId: 'puxada-frontal', sets: 4, repMin: 8, repMax: 12, restSec: 120 },
      { exerciseId: 'remada-curvada', sets: 4, repMin: 6, repMax: 10, restSec: 180 },
      { exerciseId: 'remada-baixa', sets: 3, repMin: 8, repMax: 12, restSec: 120 },
      { exerciseId: 'face-pull', sets: 3, repMin: 12, repMax: 15, restSec: 60 },
      { exerciseId: 'rosca-direta', sets: 3, repMin: 8, repMax: 12, restSec: 90 },
      { exerciseId: 'rosca-martelo', sets: 3, repMin: 10, repMax: 12, restSec: 60 },
    ],
  },
  {
    id: 'plan-c',
    nome: 'Treino C',
    foco: 'Pernas & Glúteos',
    cor: '#ff7a59',
    exercises: [
      { exerciseId: 'agachamento', sets: 4, repMin: 6, repMax: 10, restSec: 180 },
      { exerciseId: 'leg-press', sets: 3, repMin: 10, repMax: 12, restSec: 120 },
      { exerciseId: 'stiff', sets: 3, repMin: 8, repMax: 12, restSec: 120 },
      { exerciseId: 'cadeira-extensora', sets: 3, repMin: 12, repMax: 15, restSec: 90 },
      { exerciseId: 'mesa-flexora', sets: 3, repMin: 10, repMax: 15, restSec: 90 },
      { exerciseId: 'elevacao-pelvica', sets: 3, repMin: 8, repMax: 12, restSec: 120 },
      { exerciseId: 'panturrilha-em-pe', sets: 4, repMin: 12, repMax: 20, restSec: 60 },
    ],
  },
]

const PLAN_COLORS = ['#ceff00', '#ffb03a', '#ff7a59', '#8ee3f5', '#e8ecdf']

// ── Dados de exemplo (para os gráficos já nascerem vivos) ──
const SEED_BASE: Record<string, number> = {
  'supino-reto': 50, 'supino-inclinado-halteres': 18, crossover: 15,
  'desenvolvimento-halteres': 16, 'elevacao-lateral': 8, 'triceps-corda': 25, 'triceps-testa': 20,
  'puxada-frontal': 55, 'remada-curvada': 45, 'remada-baixa': 50, 'face-pull': 20,
  'rosca-direta': 25, 'rosca-martelo': 12,
  agachamento: 60, 'leg-press': 140, stiff: 50, 'cadeira-extensora': 40,
  'mesa-flexora': 35, 'elevacao-pelvica': 70, 'panturrilha-em-pe': 60,
}

function mulberry32(a: number) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* Nem tudo progride sempre — parte dos exercícios fica em platô,
   como acontece na vida real. Isso mantém os PRs em número crível. */
const UP_DEMO = new Set(['elevacao-lateral', 'triceps-corda'])

function isProgressing(exId: string) {
  if (UP_DEMO.has(exId)) return true
  let h = 0
  for (const c of exId) h = (h * 31 + c.charCodeAt(0)) | 0
  return (h >>> 3) % 10 < 3
}

function generateSeedSessions(): Session[] {
  const rnd = mulberry32(42)
  const offsets = [23, 21, 19, 16, 14, 12, 9, 7, 5, 2]
  const weightStep = [0, 1, 2, 2]
  return offsets.map((daysAgo, i) => {
    const plan = DEFAULT_PLANS[i % 3]
    const cycle = Math.floor(i / 3)
    const d = new Date()
    d.setDate(d.getDate() - daysAgo)
    d.setHours(18, 30, 0, 0)
    const logs: ExerciseLog[] = plan.exercises.map((pe) => {
      const ex = exerciseById(pe.exerciseId)!
      const progressing = isProgressing(pe.exerciseId)
      const weight = round2(
        (SEED_BASE[pe.exerciseId] ?? 20) + (progressing ? weightStep[cycle] : 0) * (ex.inc || 2.5),
      )
      const spread = pe.repMax - pe.repMin
      const sets: SetLog[] = Array.from({ length: pe.sets }, (_, si) => {
        let reps: number
        if (UP_DEMO.has(pe.exerciseId) && cycle === 3) {
          reps = pe.repMax // fechou a faixa — o app vai sugerir subir a carga
        } else if (progressing) {
          reps = Math.min(pe.repMax, pe.repMin + Math.min(spread, 1 + cycle)) - (si >= 2 ? 1 : 0)
        } else {
          reps = Math.floor((pe.repMin + pe.repMax) / 2) - (si >= 2 ? 1 : 0)
        }
        return { weight, reps: Math.max(pe.repMin, reps), done: true }
      })
      return { exerciseId: pe.exerciseId, sets }
    })
    return {
      id: `demo-${i}`,
      planId: plan.id,
      planNome: plan.nome,
      cor: plan.cor,
      dateISO: d.toISOString(),
      logs,
      durationMin: 50 + Math.floor(rnd() * 25),
      demo: true,
    }
  })
}

// ── Store ──────────────────────────────────────────────────
interface GymStore {
  plans: Plan[]
  sessions: Session[]
  active: ActiveSession | null

  startSession: (planId: string) => void
  cancelSession: () => void
  finishSession: () => Session | null
  updateSet: (logIdx: number, setIdx: number, patch: Partial<SetLog>) => void
  toggleSetDone: (logIdx: number, setIdx: number) => boolean
  addSet: (logIdx: number) => void
  removeSet: (logIdx: number) => void

  addPlan: () => void
  updatePlan: (id: string, patch: Partial<Pick<Plan, 'nome' | 'foco'>>) => void
  deletePlan: (id: string) => void
  addExerciseToPlan: (planId: string, exerciseId: string) => void
  removeExerciseFromPlan: (planId: string, idx: number) => void
  updatePlanExercise: (planId: string, idx: number, patch: Partial<Plan['exercises'][number]>) => void

  clearDemo: () => void
}

export const useGym = create<GymStore>()(
  persist(
    (set, get) => ({
      plans: DEFAULT_PLANS,
      sessions: generateSeedSessions(),
      active: null,

      startSession: (planId) => {
        const { plans, sessions } = get()
        const plan = plans.find((p) => p.id === planId)
        if (!plan) return
        const logs: ExerciseLog[] = plan.exercises.map((pe) => {
          const ex = exerciseById(pe.exerciseId)!
          const sug = suggestNext(ex, pe, sessions)
          return {
            exerciseId: pe.exerciseId,
            sets: Array.from({ length: pe.sets }, () => ({ weight: sug.weight, reps: sug.reps, done: false })),
          }
        })
        set({ active: { planId, startedAt: Date.now(), logs } })
      },

      cancelSession: () => set({ active: null }),

      finishSession: () => {
        const { active, plans, sessions } = get()
        if (!active) return null
        const plan = plans.find((p) => p.id === active.planId)
        const session: Session = {
          id: crypto.randomUUID(),
          planId: active.planId,
          planNome: plan?.nome ?? 'Treino',
          cor: plan?.cor ?? '#ceff00',
          dateISO: new Date().toISOString(),
          logs: active.logs,
          durationMin: Math.max(1, Math.round((Date.now() - active.startedAt) / 60000)),
        }
        set({ sessions: [...sessions, session], active: null })
        return session
      },

      updateSet: (logIdx, setIdx, patch) =>
        set((st) => {
          if (!st.active) return st
          const logs = st.active.logs.map((l, li) =>
            li !== logIdx ? l : { ...l, sets: l.sets.map((s, si) => (si !== setIdx ? s : { ...s, ...patch })) },
          )
          return { active: { ...st.active, logs } }
        }),

      /** Retorna true se a série marcada agora é um PR */
      toggleSetDone: (logIdx, setIdx) => {
        const st = get()
        if (!st.active) return false
        const log = st.active.logs[logIdx]
        const s = log.sets[setIdx]
        const nowDone = !s.done
        let pr = false
        if (nowDone && s.weight > 0) {
          const prev = bestE1rm(st.sessions, log.exerciseId)
          pr = prev > 0 && epley(s.weight, s.reps) > prev
        }
        st.updateSet(logIdx, setIdx, { done: nowDone, pr: nowDone ? pr : false })
        return pr
      },

      addSet: (logIdx) =>
        set((st) => {
          if (!st.active) return st
          const logs = st.active.logs.map((l, li) => {
            if (li !== logIdx) return l
            const last = l.sets[l.sets.length - 1]
            return { ...l, sets: [...l.sets, { weight: last?.weight ?? 0, reps: last?.reps ?? 8, done: false }] }
          })
          return { active: { ...st.active, logs } }
        }),

      removeSet: (logIdx) =>
        set((st) => {
          if (!st.active) return st
          const logs = st.active.logs.map((l, li) =>
            li !== logIdx || l.sets.length <= 1 ? l : { ...l, sets: l.sets.slice(0, -1) },
          )
          return { active: { ...st.active, logs } }
        }),

      addPlan: () =>
        set((st) => ({
          plans: [
            ...st.plans,
            {
              id: crypto.randomUUID(),
              nome: `Treino ${String.fromCharCode(65 + st.plans.length)}`,
              foco: 'Personalizado',
              cor: PLAN_COLORS[st.plans.length % PLAN_COLORS.length],
              exercises: [],
            },
          ],
        })),

      updatePlan: (id, patch) =>
        set((st) => ({ plans: st.plans.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),

      deletePlan: (id) => set((st) => ({ plans: st.plans.filter((p) => p.id !== id) })),

      addExerciseToPlan: (planId, exerciseId) =>
        set((st) => ({
          plans: st.plans.map((p) => {
            if (p.id !== planId || p.exercises.some((e) => e.exerciseId === exerciseId)) return p
            const ex = EXERCISES.find((e) => e.id === exerciseId)!
            return {
              ...p,
              exercises: [...p.exercises, { exerciseId, sets: 3, repMin: 8, repMax: 12, restSec: ex.restSug }],
            }
          }),
        })),

      removeExerciseFromPlan: (planId, idx) =>
        set((st) => ({
          plans: st.plans.map((p) =>
            p.id !== planId ? p : { ...p, exercises: p.exercises.filter((_, i) => i !== idx) },
          ),
        })),

      updatePlanExercise: (planId, idx, patch) =>
        set((st) => ({
          plans: st.plans.map((p) =>
            p.id !== planId
              ? p
              : { ...p, exercises: p.exercises.map((e, i) => (i !== idx ? e : { ...e, ...patch })) },
          ),
        })),

      clearDemo: () => set((st) => ({ sessions: st.sessions.filter((s) => !s.demo) })),
    }),
    {
      name: 'forja-storage',
      version: 2,
      // v2: paleta migrou do verde-ácido antigo para o volt (#ceff00)
      migrate: (persisted: unknown) => {
        const st = persisted as { plans?: Plan[]; sessions?: Session[] }
        const toVolt = (c: string) => (c === '#c6f32e' ? '#ceff00' : c)
        if (st?.plans) st.plans = st.plans.map((p) => ({ ...p, cor: toVolt(p.cor) }))
        if (st?.sessions) st.sessions = st.sessions.map((s) => ({ ...s, cor: toVolt(s.cor) }))
        return st
      },
    },
  ),
)

/** Próximo treino sugerido: cicla A → B → C a partir da última sessão */
export function nextPlan(plans: Plan[], sessions: Session[]): Plan | null {
  if (!plans.length) return null
  const sorted = [...sessions].sort((a, b) => b.dateISO.localeCompare(a.dateISO))
  const last = sorted[0]
  if (!last) return plans[0]
  const idx = plans.findIndex((p) => p.id === last.planId)
  return plans[(idx + 1) % plans.length] ?? plans[0]
}
