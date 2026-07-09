import { useEffect, useMemo, useState } from 'react'
import { motion, type Variants } from 'motion/react'
import { useGym } from '../lib/store'
import { exerciseHistory, fmtDate, fmtKg, prEvents, relDays } from '../lib/calc'
import { EXERCISES, exerciseById } from '../lib/exercises'
import { LineChart } from '../components/Charts'

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
}

type Metric = 'top' | 'e1rm' | 'vol'
const METRICS: { id: Metric; label: string; unit: string }[] = [
  { id: 'top', label: 'Carga', unit: 'kg' },
  { id: 'e1rm', label: '1RM est.', unit: 'kg' },
  { id: 'vol', label: 'Volume', unit: 'kg' },
]

export function Progress() {
  const { sessions, clearDemo } = useGym()
  const [metric, setMetric] = useState<Metric>('top')

  const tracked = useMemo(() => {
    return EXERCISES.map((ex) => ({ ex, hist: exerciseHistory(sessions, ex.id) }))
      .filter((t) => t.hist.length > 0)
      .sort((a, b) => b.hist[b.hist.length - 1].dateISO.localeCompare(a.hist[a.hist.length - 1].dateISO))
  }, [sessions])

  const [exId, setExId] = useState<string | null>(null)
  useEffect(() => {
    if (!exId || !tracked.some((t) => t.ex.id === exId)) setExId(tracked[0]?.ex.id ?? null)
  }, [tracked, exId])

  const sel = tracked.find((t) => t.ex.id === exId)
  const prs = useMemo(() => prEvents(sessions), [sessions])
  const hasDemo = sessions.some((s) => s.demo)

  if (!tracked.length) {
    return (
      <div className="empty card">
        <div className="display">Sem histórico ainda</div>
        <p className="hint">Finalize seu primeiro treino e a progressão de carga aparece aqui.</p>
      </div>
    )
  }

  const points =
    sel?.hist.map((h) => ({
      label: fmtDate(h.dateISO),
      value: metric === 'top' ? h.top : metric === 'e1rm' ? h.e1rm : h.vol,
    })) ?? []

  const first = sel?.hist[0]
  const last = sel?.hist[sel.hist.length - 1]
  const delta = first && last ? last.top - first.top : 0
  const recorde = sel ? Math.max(...sel.hist.map((h) => h.e1rm)) : 0

  return (
    <motion.div className="stack" variants={stagger} initial="hidden" animate="show">
      <motion.header className="page-head" variants={item}>
        <div className="label">progressão de carga</div>
        <h1 className="display">Progresso</h1>
      </motion.header>

      <motion.div className="chip-row" variants={item}>
        {tracked.map(({ ex }) => (
          <button key={ex.id} className={'chip' + (ex.id === exId ? ' on' : '')} onClick={() => setExId(ex.id)}>
            {ex.nome}
          </button>
        ))}
      </motion.div>

      <motion.section className="card" variants={item}>
        <div className="seg" style={{ marginBottom: 16 }}>
          {METRICS.map((m) => (
            <button key={m.id} className={metric === m.id ? 'on' : ''} onClick={() => setMetric(m.id)}>
              {metric === m.id && (
                <motion.div layoutId="seg-metric" className="seg-bg" transition={{ type: 'spring', stiffness: 460, damping: 38 }} />
              )}
              {m.label}
            </button>
          ))}
        </div>

        <LineChart
          points={points}
          unit={METRICS.find((m) => m.id === metric)!.unit}
          chartKey={`${exId}-${metric}`}
          color={metric === 'e1rm' ? 'var(--amber)' : 'var(--acid)'}
        />

        {sel && (
          <div className="stat-grid" style={{ marginTop: 14 }}>
            <div className="stat">
              <b style={{ color: 'var(--amber)' }}>{fmtKg(recorde)}</b>
              <span className="label">Recorde 1RM est.</span>
            </div>
            <div className="stat">
              <b>{last ? fmtKg(last.top) : '—'}</b>
              <span className="label">Carga atual</span>
            </div>
            <div className="stat">
              <b style={{ color: delta > 0 ? 'var(--acid)' : undefined }}>
                {delta > 0 ? '+' : ''}
                {fmtKg(delta)}
              </b>
              <span className="label">Evolução</span>
            </div>
          </div>
        )}
      </motion.section>

      {prs.length > 0 && (
        <motion.section className="card" variants={item}>
          <div className="label" style={{ marginBottom: 6 }}>
            Linha do tempo de recordes
          </div>
          {prs.slice(0, 12).map((p, i) => (
            <div key={`${p.exerciseId}-${p.dateISO}-${i}`} className="ex-row" style={{ cursor: 'default' }}>
              <span className="pr-badge">PR</span>
              <div className="ex-info">
                <div className="ex-nome">{exerciseById(p.exerciseId)?.nome ?? p.exerciseId}</div>
                <div className="ex-meta">
                  {relDays(p.dateISO)} · {fmtKg(p.weight)} × {p.reps} reps
                </div>
              </div>
              <span className="mono" style={{ color: 'var(--amber)', fontWeight: 700, fontSize: 14 }}>
                {fmtKg(p.e1rm)}
              </span>
            </div>
          ))}
        </motion.section>
      )}

      {hasDemo && (
        <motion.div className="row-between card-flat" variants={item} style={{ padding: '12px 16px' }}>
          <span className="hint">Este histórico contém dados de exemplo.</span>
          <button
            className="chip"
            onClick={() => {
              if (window.confirm('Remover todas as sessões de exemplo? Seus treinos reais são mantidos.')) clearDemo()
            }}
          >
            Limpar exemplos
          </button>
        </motion.div>
      )}
    </motion.div>
  )
}
