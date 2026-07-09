export type MuscleGroup =
  | 'Peito'
  | 'Costas'
  | 'Pernas'
  | 'Glúteos'
  | 'Ombros'
  | 'Bíceps'
  | 'Tríceps'
  | 'Abdômen'

export interface Exercise {
  id: string
  nome: string
  grupo: MuscleGroup
  tipo: 'composto' | 'isolado'
  equipamento: string
  /** Dica de execução escrita pelo personal trainer */
  dica: string
  /** Incremento de carga sugerido quando fechar a faixa de reps (kg) */
  inc: number
  /** Descanso sugerido entre séries (segundos) */
  restSug: number
}

export interface PlanExercise {
  exerciseId: string
  sets: number
  repMin: number
  repMax: number
  restSec: number
}

export interface Plan {
  id: string
  nome: string
  foco: string
  cor: string
  exercises: PlanExercise[]
}

export interface SetLog {
  weight: number
  reps: number
  done: boolean
  /** Marcado quando esta série estabeleceu um novo recorde de 1RM estimado */
  pr?: boolean
}

export interface ExerciseLog {
  exerciseId: string
  sets: SetLog[]
}

export interface Session {
  id: string
  planId: string
  planNome: string
  cor: string
  dateISO: string
  logs: ExerciseLog[]
  durationMin: number
  /** Sessões geradas como dados de exemplo */
  demo?: boolean
}

export interface ActiveSession {
  planId: string
  startedAt: number
  logs: ExerciseLog[]
}
