import { useState } from 'react'
import { AnimatePresence, motion, type Variants } from 'motion/react'
import { useGym } from '../lib/store'
import { fmtNum } from '../lib/calc'
import { EXERCISES, GRUPOS, exerciseById } from '../lib/exercises'
import { Stepper } from '../components/Stepper'
import { Sheet } from '../components/Sheet'
import { IconChevron, IconInfo, IconPlus, IconTrash, IconX } from '../components/Icons'

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
}

export function Plans() {
  const gym = useGym()
  const { plans } = gym
  const [open, setOpen] = useState<string | null>(null)
  const [pickerFor, setPickerFor] = useState<string | null>(null)

  return (
    <motion.div className="stack" variants={stagger} initial="hidden" animate="show">
      <motion.header className="page-head" variants={item}>
        <div className="label">monte sua rotina</div>
        <h1 className="display">Planos</h1>
      </motion.header>

      {plans.map((p) => (
        <motion.section key={p.id} className="card" variants={item}>
          <div className="row" style={{ cursor: 'pointer' }} onClick={() => setOpen(open === p.id ? null : p.id)}>
            <span className="dot" style={{ background: p.cor, boxShadow: `0 0 12px ${p.cor}66` }} />
            <div style={{ flex: 1, minWidth: 0 }} onClick={(e) => e.stopPropagation()}>
              <input
                className="plan-name-input"
                value={p.nome}
                onChange={(e) => gym.updatePlan(p.id, { nome: e.target.value })}
                aria-label="nome do plano"
              />
              <input
                className="plan-foco-input"
                value={p.foco}
                onChange={(e) => gym.updatePlan(p.id, { foco: e.target.value })}
                aria-label="foco do plano"
              />
            </div>
            <span className="tag">{p.exercises.length} exerc.</span>
            <span style={{ color: 'var(--muted)', display: 'flex' }}>
              <IconChevron size={18} open={open === p.id} />
            </span>
          </div>

          <AnimatePresence initial={false}>
            {open === p.id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ paddingTop: 14 }}>
                  {p.exercises.length === 0 && (
                    <p className="hint" style={{ padding: '6px 0 12px' }}>
                      Nenhum exercício ainda — adicione da biblioteca.
                    </p>
                  )}

                  {p.exercises.map((pe, i) => {
                    const ex = exerciseById(pe.exerciseId)
                    return (
                      <div key={pe.exerciseId} style={{ padding: '13px 0', borderBottom: '1px solid var(--line)' }}>
                        <div className="row-between">
                          <div className="ex-nome">{ex?.nome ?? pe.exerciseId}</div>
                          <button
                            className="icon-btn"
                            style={{ width: 32, height: 32 }}
                            aria-label="remover exercício"
                            onClick={() => gym.removeExerciseFromPlan(p.id, i)}
                          >
                            <IconTrash size={15} />
                          </button>
                        </div>
                        <div className="pe-grid" style={{ marginTop: 10 }}>
                          <div>
                            <span className="label pe-label">séries</span>
                            <Stepper small value={pe.sets} step={1} min={1} onChange={(n) => gym.updatePlanExercise(p.id, i, { sets: Math.round(n) })} />
                          </div>
                          <div>
                            <span className="label pe-label">rep mín</span>
                            <Stepper
                              small
                              value={pe.repMin}
                              step={1}
                              min={1}
                              onChange={(n) => gym.updatePlanExercise(p.id, i, { repMin: Math.min(Math.round(n), pe.repMax) })}
                            />
                          </div>
                          <div>
                            <span className="label pe-label">rep máx</span>
                            <Stepper
                              small
                              value={pe.repMax}
                              step={1}
                              min={1}
                              onChange={(n) => gym.updatePlanExercise(p.id, i, { repMax: Math.max(Math.round(n), pe.repMin) })}
                            />
                          </div>
                          <div>
                            <span className="label pe-label">descanso</span>
                            <select
                              className="input"
                              value={pe.restSec}
                              onChange={(e) => gym.updatePlanExercise(p.id, i, { restSec: +e.target.value })}
                            >
                              {[45, 60, 90, 120, 150, 180, 240].map((s) => (
                                <option key={s} value={s}>
                                  {s}s
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    )
                  })}

                  <div className="row" style={{ marginTop: 14, gap: 10 }}>
                    <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setPickerFor(p.id)}>
                      <IconPlus size={15} /> Exercício
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => {
                        if (window.confirm(`Excluir ${p.nome}? O histórico de treinos é mantido.`)) gym.deletePlan(p.id)
                      }}
                    >
                      <IconTrash size={15} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>
      ))}

      <motion.div variants={item}>
        <button
          className="btn btn-ghost btn-block"
          onClick={() => {
            gym.addPlan()
          }}
        >
          <IconPlus size={16} /> Novo plano
        </button>
      </motion.div>

      <AnimatePresence>
        {pickerFor && <ExercisePicker planId={pickerFor} onClose={() => setPickerFor(null)} />}
      </AnimatePresence>
    </motion.div>
  )
}

// ── Biblioteca / seletor de exercícios ─────────────────────
function ExercisePicker({ planId, onClose }: { planId: string; onClose: () => void }) {
  const gym = useGym()
  const plan = gym.plans.find((p) => p.id === planId)
  const [q, setQ] = useState('')
  const [grupo, setGrupo] = useState<string>('Todos')
  const [info, setInfo] = useState<string | null>(null)

  if (!plan) return null

  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const filtered = EXERCISES.filter(
    (ex) => (grupo === 'Todos' || ex.grupo === grupo) && (q.trim() === '' || norm(ex.nome).includes(norm(q))),
  )

  return (
    <Sheet onClose={onClose}>
      <div className="row-between" style={{ marginBottom: 12 }}>
        <div>
          <div className="label">adicionar a {plan.nome}</div>
          <h2 className="display" style={{ fontSize: 28 }}>
            Biblioteca
          </h2>
        </div>
        <button className="icon-btn" aria-label="fechar" onClick={onClose}>
          <IconX size={18} />
        </button>
      </div>

      <input className="input" placeholder="Buscar exercício…" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: 10 }} />

      <div className="chip-row" style={{ flex: 'none' }}>
        {['Todos', ...GRUPOS].map((g) => (
          <button key={g} className={'chip' + (grupo === g ? ' on' : '')} onClick={() => setGrupo(g)}>
            {g}
          </button>
        ))}
      </div>

      <div className="sheet-scroll">
        {filtered.map((ex) => {
          const idx = plan.exercises.findIndex((e) => e.exerciseId === ex.id)
          const inPlan = idx >= 0
          return (
            <div key={ex.id}>
              <div
                className="ex-row"
                onClick={() => (inPlan ? gym.removeExerciseFromPlan(planId, idx) : gym.addExerciseToPlan(planId, ex.id))}
              >
                <div className="ex-info">
                  <div className="ex-nome" style={{ color: inPlan ? 'var(--acid)' : undefined }}>
                    {ex.nome}
                  </div>
                  <div className="ex-meta">
                    {ex.grupo} · {ex.equipamento} · {ex.tipo}
                  </div>
                </div>
                <button
                  className="icon-btn"
                  style={{ width: 32, height: 32 }}
                  aria-label="dica de execução"
                  onClick={(e) => {
                    e.stopPropagation()
                    setInfo(info === ex.id ? null : ex.id)
                  }}
                >
                  <IconInfo size={15} />
                </button>
                <span className="tag" style={inPlan ? { color: 'var(--acid)', borderColor: 'var(--acid)' } : undefined}>
                  {inPlan ? '✓ no plano' : 'adicionar'}
                </span>
              </div>
              <AnimatePresence>
                {info === ex.id && (
                  <motion.p
                    className="hint"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    style={{ overflow: 'hidden', paddingLeft: 4 }}
                  >
                    💡 {ex.dica}
                    <br />
                    <span style={{ color: 'var(--faint)' }}>
                      Progressão: +{fmtNum(ex.inc)} kg ao fechar a faixa · descanso sugerido {ex.restSug}s
                    </span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          )
        })}
        {!filtered.length && <p className="hint" style={{ padding: 20, textAlign: 'center' }}>Nada encontrado.</p>}
      </div>
    </Sheet>
  )
}
