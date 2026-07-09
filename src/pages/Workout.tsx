import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, type Variants } from 'motion/react'
import { useGym, nextPlan } from '../lib/store'
import {
  bestE1rm,
  exerciseHistory,
  fmtKg,
  fmtVol,
  relDays,
  suggestNext,
} from '../lib/calc'
import { exerciseById } from '../lib/exercises'
import { useTimer } from '../lib/timer'
import { Stepper } from '../components/Stepper'
import { Sheet } from '../components/Sheet'
import { IconCheck, IconMinus, IconPlus, IconX } from '../components/Icons'
import type { Tab } from '../components/Nav'
import type { Session } from '../lib/types'

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }
const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
}

export function Workout({ setTab }: { setTab: (t: Tab) => void }) {
  const gym = useGym()
  const { active, plans, sessions } = gym
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saved, setSaved] = useState<Session | null>(null)

  return (
    <>
      {active ? <ActiveWorkout onFinishRequest={() => setConfirmOpen(true)} /> : <Chooser />}

      {/* Resumo antes de salvar */}
      <AnimatePresence>
        {confirmOpen && active && (
          <Sheet onClose={() => setConfirmOpen(false)}>
            <SummaryContent
              title="Finalizar treino?"
              volume={activeVolume()}
              sets={activeSetsDone()}
              minutes={Math.max(1, Math.round((Date.now() - active.startedAt) / 60000))}
              prCount={active.logs.reduce((a, l) => a + l.sets.filter((s) => s.done && s.pr).length, 0)}
            />
            <div className="stack" style={{ marginTop: 18 }}>
              <button
                className="btn btn-acid btn-big btn-block"
                onClick={() => {
                  const s = gym.finishSession()
                  setConfirmOpen(false)
                  setSaved(s)
                }}
              >
                Salvar treino
              </button>
              <button className="btn btn-ghost btn-block" onClick={() => setConfirmOpen(false)}>
                Voltar ao treino
              </button>
            </div>
          </Sheet>
        )}
      </AnimatePresence>

      {/* Treino salvo */}
      <AnimatePresence>
        {saved && (
          <Sheet onClose={() => setSaved(null)}>
            <motion.div
              initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
              animate={{ scale: 1, rotate: -3, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.1 }}
              style={{ alignSelf: 'flex-start' }}
            >
              <span className="pr-badge" style={{ fontSize: 16, padding: '6px 14px' }}>
                TREINO SALVO
              </span>
            </motion.div>
            <SummaryContent
              title={saved.planNome}
              volume={saved.logs.reduce((a, l) => a + l.sets.reduce((b, s) => b + (s.done ? s.weight * s.reps : 0), 0), 0)}
              sets={saved.logs.reduce((a, l) => a + l.sets.filter((s) => s.done).length, 0)}
              minutes={saved.durationMin}
              prCount={saved.logs.reduce((a, l) => a + l.sets.filter((s) => s.done && s.pr).length, 0)}
            />
            <div className="stack" style={{ marginTop: 18 }}>
              <button
                className="btn btn-acid btn-big btn-block"
                onClick={() => {
                  setSaved(null)
                  setTab('progresso')
                }}
              >
                Ver progresso
              </button>
              <button
                className="btn btn-ghost btn-block"
                onClick={() => {
                  setSaved(null)
                  setTab('hoje')
                }}
              >
                Fechar
              </button>
            </div>
          </Sheet>
        )}
      </AnimatePresence>
    </>
  )

  function activeVolume() {
    return active ? active.logs.reduce((a, l) => a + l.sets.reduce((b, s) => b + (s.done ? s.weight * s.reps : 0), 0), 0) : 0
  }
  function activeSetsDone() {
    return active ? active.logs.reduce((a, l) => a + l.sets.filter((s) => s.done).length, 0) : 0
  }
}

// ── Escolha do plano ───────────────────────────────────────
function Chooser() {
  const { plans, sessions, startSession } = useGym()
  const suggested = nextPlan(plans, sessions)

  return (
    <motion.div className="stack" variants={stagger} initial="hidden" animate="show">
      <motion.header className="page-head" variants={item}>
        <div className="label">escolha o plano</div>
        <h1 className="display">Treino</h1>
      </motion.header>

      {plans.length === 0 && (
        <motion.div className="empty card" variants={item}>
          <div className="display">Nenhum plano</div>
          <p className="hint">Crie um plano na aba Planos para começar a treinar.</p>
        </motion.div>
      )}

      {plans.map((p) => {
        const last = [...sessions].filter((s) => s.planId === p.id).sort((a, b) => b.dateISO.localeCompare(a.dateISO))[0]
        return (
          <motion.section key={p.id} className="card" variants={item}>
            <div className="row-between">
              <div className="row" style={{ minWidth: 0 }}>
                <span className="dot" style={{ background: p.cor, boxShadow: `0 0 12px ${p.cor}66` }} />
                <div style={{ minWidth: 0 }}>
                  <h3 className="display" style={{ fontSize: 24 }}>
                    {p.nome}
                    {suggested?.id === p.id && (
                      <span className="tag" style={{ marginLeft: 10, color: 'var(--acid)', borderColor: 'var(--acid)', verticalAlign: 'middle' }}>
                        sugerido
                      </span>
                    )}
                  </h3>
                  <div className="hint">
                    {p.foco} · {p.exercises.length} exercícios{last ? ` · última vez ${relDays(last.dateISO)}` : ''}
                  </div>
                </div>
              </div>
            </div>
            <button
              className={'btn btn-block ' + (suggested?.id === p.id ? 'btn-acid' : '')}
              style={{ marginTop: 16 }}
              onClick={() => startSession(p.id)}
              disabled={p.exercises.length === 0}
            >
              Iniciar {p.nome}
            </button>
          </motion.section>
        )
      })}
    </motion.div>
  )
}

// ── Treino ativo ───────────────────────────────────────────
function ActiveWorkout({ onFinishRequest }: { onFinishRequest: () => void }) {
  const { active, plans, sessions, updateSet, toggleSetDone, addSet, removeSet, cancelSession } = useGym()
  const startTimer = useTimer((t) => t.start)
  const [, tick] = useState(0)

  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 30000)
    return () => clearInterval(id)
  }, [])

  const plan = plans.find((p) => p.id === active?.planId)
  const suggestions = useMemo(() => {
    if (!active || !plan) return []
    return active.logs.map((log) => {
      const ex = exerciseById(log.exerciseId)
      const pe = plan.exercises.find((e) => e.exerciseId === log.exerciseId)
      return ex && pe ? suggestNext(ex, pe, sessions) : null
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.planId, plan, sessions])

  if (!active || !plan) return null

  const minutes = Math.max(0, Math.round((Date.now() - active.startedAt) / 60000))
  const totalSets = active.logs.reduce((a, l) => a + l.sets.length, 0)
  const doneSets = active.logs.reduce((a, l) => a + l.sets.filter((s) => s.done).length, 0)
  const volume = active.logs.reduce((a, l) => a + l.sets.reduce((b, s) => b + (s.done ? s.weight * s.reps : 0), 0), 0)

  return (
    <motion.div className="stack" variants={stagger} initial="hidden" animate="show">
      <motion.header className="page-head" variants={item} style={{ marginBottom: 6 }}>
        <div className="row-between">
          <div>
            <div className="label" style={{ color: 'var(--acid)' }}>
              ● em andamento · {minutes} min
            </div>
            <h1 className="display" style={{ fontSize: 42 }}>
              {plan.nome}
            </h1>
          </div>
          <button
            className="icon-btn"
            aria-label="descartar treino"
            onClick={() => {
              if (window.confirm('Descartar este treino? As séries registradas serão perdidas.')) cancelSession()
            }}
          >
            <IconX size={18} />
          </button>
        </div>
        <div className="row" style={{ gap: 16, marginTop: 8 }}>
          <span className="hint mono">
            {doneSets}/{totalSets} séries
          </span>
          <span className="hint mono">{fmtVol(volume)}</span>
        </div>
      </motion.header>

      {active.logs.map((log, li) => {
        const ex = exerciseById(log.exerciseId)
        const pe = plan.exercises.find((e) => e.exerciseId === log.exerciseId)
        if (!ex) return null
        const sug = suggestions[li]
        const hist = exerciseHistory(sessions, ex.id)
        const lastH = hist[hist.length - 1]
        const best = bestE1rm(sessions, ex.id)
        const prCount = log.sets.filter((s) => s.done && s.pr).length

        return (
          <motion.section key={log.exerciseId} className="card" variants={item}>
            <div className="row-between" style={{ marginBottom: 4 }}>
              <div style={{ minWidth: 0 }}>
                <div className="ex-nome" style={{ fontSize: 16 }}>
                  {ex.nome}
                </div>
                <div className="ex-meta">
                  {ex.grupo}
                  {pe ? ` · alvo ${pe.sets}×${pe.repMin}–${pe.repMax}` : ''}
                  {lastH ? ` · última ${fmtKg(lastH.top)}` : ''}
                  {best > 0 ? ` · rec. ${fmtKg(best)}` : ''}
                </div>
              </div>
              <AnimatePresence>
                {prCount > 0 && (
                  <motion.span
                    className="pr-badge"
                    initial={{ scale: 2, rotate: 10, opacity: 0 }}
                    animate={{ scale: 1, rotate: -4, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 16 }}
                  >
                    {prCount > 1 ? `${prCount}× PR!` : 'PR!'}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            {sug && (
              <div className={`sug ${sug.kind}`} style={{ margin: '10px 0 4px' }}>
                {sug.kind === 'up' ? '▲' : sug.kind === 'hold' ? '▶' : '●'} {sug.hint}
              </div>
            )}

            <div className="set-row" style={{ paddingBottom: 0 }}>
              <span />
              <span className="label" style={{ textAlign: 'center' }}>
                kg
              </span>
              <span className="label" style={{ textAlign: 'center' }}>
                reps
              </span>
              <span />
            </div>

            {log.sets.map((s, si) => (
              <motion.div
                key={si}
                className={'set-row' + (s.done ? ' done' : '')}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: si * 0.04 }}
              >
                {s.done && s.pr ? (
                  <span className="pr-badge" style={{ fontSize: 9, padding: '2px 5px', justifySelf: 'center' }}>
                    PR
                  </span>
                ) : (
                  <span className="set-n">{si + 1}</span>
                )}
                <Stepper
                  value={s.weight}
                  step={ex.inc || 2.5}
                  onChange={(w) => updateSet(li, si, { weight: w, pr: false })}
                  ariaLabel={`carga série ${si + 1}`}
                />
                <Stepper
                  value={s.reps}
                  step={1}
                  onChange={(r) => updateSet(li, si, { reps: Math.round(r), pr: false })}
                  ariaLabel={`repetições série ${si + 1}`}
                />
                <motion.button
                  className={'check-btn' + (s.done ? ' on' : '')}
                  whileTap={{ scale: 0.85 }}
                  aria-label={s.done ? 'desmarcar série' : 'concluir série'}
                  onClick={() => {
                    const becameDone = !s.done
                    toggleSetDone(li, si)
                    if (becameDone) startTimer(pe?.restSec ?? ex.restSug)
                  }}
                >
                  <IconCheck size={20} />
                </motion.button>
              </motion.div>
            ))}

            <div className="row" style={{ marginTop: 10, gap: 8 }}>
              <button className="chip" onClick={() => addSet(li)}>
                <IconPlus size={13} /> série
              </button>
              {log.sets.length > 1 && (
                <button className="chip" onClick={() => removeSet(li)}>
                  <IconMinus size={13} /> série
                </button>
              )}
            </div>
          </motion.section>
        )
      })}

      <motion.div variants={item}>
        <button className="btn btn-acid btn-big btn-block" onClick={onFinishRequest}>
          Finalizar treino
        </button>
      </motion.div>
    </motion.div>
  )
}

// ── Peças compartilhadas ───────────────────────────────────
function SummaryContent({
  title,
  volume,
  sets,
  minutes,
  prCount,
}: {
  title: string
  volume: number
  sets: number
  minutes: number
  prCount: number
}) {
  return (
    <div>
      <h2 className="display" style={{ fontSize: 32, margin: '10px 0 16px' }}>
        {title}
      </h2>
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        <div className="stat">
          <b style={{ color: 'var(--acid)' }}>{fmtVol(volume)}</b>
          <span className="label">Volume total</span>
        </div>
        <div className="stat">
          <b>{sets}</b>
          <span className="label">Séries feitas</span>
        </div>
        <div className="stat">
          <b>{minutes} min</b>
          <span className="label">Duração</span>
        </div>
        <div className="stat">
          <b style={{ color: prCount > 0 ? 'var(--amber)' : undefined }}>{prCount}</b>
          <span className="label">Recordes</span>
        </div>
      </div>
    </div>
  )
}
