import { motion, type Variants } from 'motion/react'
import { nextPlan, useGym } from '../lib/store'
import { fmtKg, fmtVol, prEvents, relDays, trainedWeekdays, weeklyVolume } from '../lib/calc'
import { exerciseById } from '../lib/exercises'
import { Ticker } from '../components/Ticker'
import { Bars } from '../components/Charts'
import type { Tab } from '../components/Nav'

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
}

const DIAS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']

export function Today({ setTab }: { setTab: (t: Tab) => void }) {
  const { plans, sessions, active, startSession } = useGym()

  const next = nextPlan(plans, sessions)
  const trained = trainedWeekdays(sessions)
  const todayIdx = (new Date().getDay() + 6) % 7
  const weeks = weeklyVolume(sessions, 6)
  const volSemana = weeks[weeks.length - 1]?.value ?? 0

  const now = new Date()
  const treinosMes = sessions.filter((s) => {
    const d = new Date(s.dateISO)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length

  const prs = prEvents(sessions)
  const prs30 = prs.filter((p) => Date.now() - new Date(p.dateISO).getTime() < 30 * 86400000)

  const dateLong = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <motion.div className="stack-lg" variants={stagger} initial="hidden" animate="show">
      <motion.header className="page-head" variants={item} style={{ marginBottom: 4 }}>
        <div className="label">{dateLong}</div>
        <h1 className="display">
          FOR<em>JA</em>
        </h1>
        <div className="stripe-bar" style={{ width: 130, marginTop: 10 }} />
      </motion.header>

      {/* Próximo treino / treino em andamento */}
      {(active || next) && (
        <motion.section className="hero" variants={item}>
          <div className="label" style={{ color: 'var(--acid)' }}>
            {active ? '● treino em andamento' : 'próximo treino'}
          </div>
          <h2 className="display">{active ? plans.find((p) => p.id === active.planId)?.nome ?? 'Treino' : next!.nome}</h2>
          <div className="foco">{active ? 'Continue de onde parou.' : next!.foco}</div>
          <button
            className="btn btn-acid btn-big"
            onClick={() => {
              if (!active) startSession(next!.id)
              setTab('treino')
            }}
          >
            {active ? 'Continuar treino' : 'Começar agora'}
          </button>
        </motion.section>
      )}

      {/* Semana */}
      <motion.section className="card" variants={item}>
        <div className="row-between" style={{ marginBottom: 14 }}>
          <span className="label">Esta semana</span>
          <span className="hint mono">{trained.size}/7</span>
        </div>
        <div className="week-dots">
          {DIAS.map((d, i) => (
            <div key={i} className={'week-dot' + (trained.has(i) ? ' done' : '') + (i === todayIdx ? ' today' : '')}>
              <i />
              {d}
            </div>
          ))}
        </div>
      </motion.section>

      {/* Números */}
      <motion.div className="stat-grid" variants={item}>
        <div className="stat">
          <b style={{ color: 'var(--acid)' }}>
            <Ticker value={volSemana} format={fmtVol} />
          </b>
          <span className="label">Volume · semana</span>
        </div>
        <div className="stat">
          <b>
            <Ticker value={treinosMes} />
          </b>
          <span className="label">Treinos · mês</span>
        </div>
        <div className="stat">
          <b style={{ color: 'var(--amber)' }}>
            <Ticker value={prs30.length} />
          </b>
          <span className="label">PRs · 30 dias</span>
        </div>
      </motion.div>

      {/* Volume semanal */}
      <motion.section className="card" variants={item}>
        <div className="label" style={{ marginBottom: 16 }}>
          Volume semanal (6 semanas)
        </div>
        <Bars data={weeks} />
      </motion.section>

      {/* Últimos PRs */}
      {prs.length > 0 && (
        <motion.section className="card" variants={item}>
          <div className="row-between" style={{ marginBottom: 6 }}>
            <span className="label">Últimos recordes</span>
            <button className="chip" onClick={() => setTab('progresso')}>
              ver tudo
            </button>
          </div>
          {prs.slice(0, 3).map((p, i) => (
            <div key={i} className="ex-row" style={{ cursor: 'default' }}>
              <span className="pr-badge">PR</span>
              <div className="ex-info">
                <div className="ex-nome">{exerciseById(p.exerciseId)?.nome ?? p.exerciseId}</div>
                <div className="ex-meta">
                  {relDays(p.dateISO)} · {fmtKg(p.weight)} × {p.reps}
                </div>
              </div>
              <span className="mono" style={{ color: 'var(--amber)', fontWeight: 700, fontSize: 14 }}>
                {fmtKg(p.e1rm)}
              </span>
            </div>
          ))}
        </motion.section>
      )}
    </motion.div>
  )
}
