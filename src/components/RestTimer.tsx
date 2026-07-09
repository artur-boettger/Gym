import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { beep, useTimer } from '../lib/timer'
import { IconX } from './Icons'

const mmss = (s: number) => {
  const t = Math.ceil(s)
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

const R = 86
const CIRC = 2 * Math.PI * R

/** Timer de descanso global — pílula flutuante + overlay com anel animado */
export function RestTimer() {
  const { endsAt, total, start, add, stop } = useTimer()
  const [expanded, setExpanded] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const doneRef = useRef(false)

  useEffect(() => {
    doneRef.current = false
    if (!endsAt) {
      setExpanded(false)
      return
    }
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(id)
  }, [endsAt])

  const remaining = endsAt ? Math.max(0, (endsAt - now) / 1000) : 0
  const finished = !!endsAt && remaining <= 0

  useEffect(() => {
    if (finished && !doneRef.current) {
      doneRef.current = true
      beep()
      try {
        navigator.vibrate?.([220, 90, 220])
      } catch {
        /* sem suporte */
      }
      const t = setTimeout(() => stop(), 2200)
      return () => clearTimeout(t)
    }
  }, [finished, stop])

  const frac = total > 0 ? remaining / total : 0

  return (
    <>
      <AnimatePresence>
        {endsAt && !expanded && (
          <motion.button
            key="pill"
            className={'timer-pill' + (finished ? ' pulse' : '')}
            initial={{ y: 70, opacity: 0, x: '-50%' }}
            animate={{ y: 0, opacity: 1, x: '-50%' }}
            exit={{ y: 70, opacity: 0, x: '-50%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={() => setExpanded(true)}
          >
            <svg width="30" height="30" viewBox="0 0 30 30">
              <circle cx="15" cy="15" r="12" fill="none" stroke="var(--line-strong)" strokeWidth="3" />
              <circle
                cx="15"
                cy="15"
                r="12"
                fill="none"
                stroke="var(--acid)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 12}
                strokeDashoffset={2 * Math.PI * 12 * (1 - frac)}
                transform="rotate(-90 15 15)"
                style={{ transition: 'stroke-dashoffset .2s linear' }}
              />
            </svg>
            <b>{finished ? 'PRONTO!' : mmss(remaining)}</b>
            <span className="label" style={{ color: 'var(--muted)' }}>
              descanso
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {endsAt && expanded && (
          <motion.div
            key="overlay"
            className="timer-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpanded(false)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}
            >
              <div className="label">{finished ? 'descanso encerrado' : 'descansando'}</div>

              <div style={{ position: 'relative', width: 220, height: 220 }}>
                <svg width="220" height="220" viewBox="0 0 220 220">
                  <circle cx="110" cy="110" r={R} fill="none" stroke="var(--line)" strokeWidth="9" />
                  <circle
                    cx="110"
                    cy="110"
                    r={R}
                    fill="none"
                    stroke={finished ? 'var(--amber)' : 'var(--acid)'}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={CIRC}
                    strokeDashoffset={CIRC * (1 - frac)}
                    transform="rotate(-90 110 110)"
                    style={{ transition: 'stroke-dashoffset .2s linear', filter: 'drop-shadow(0 0 14px rgba(206, 255, 0,.5))' }}
                  />
                </svg>
                <div
                  className={'timer-big' + (finished ? ' pulse' : '')}
                  style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  {finished ? 'JÁ!' : mmss(remaining)}
                </div>
              </div>

              {!finished && (
                <div className="row" style={{ gap: 12 }}>
                  <button className="btn btn-ghost" onClick={() => add(-15)}>
                    −15s
                  </button>
                  <button className="btn btn-ghost" onClick={() => add(15)}>
                    +15s
                  </button>
                </div>
              )}

              <div className="row" style={{ gap: 8 }}>
                {[60, 90, 120, 180].map((s) => (
                  <button key={s} className="chip" onClick={() => start(s)}>
                    {mmss(s)}
                  </button>
                ))}
              </div>

              <button className="btn btn-ghost" onClick={() => stop()}>
                <IconX size={16} /> Pular descanso
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
