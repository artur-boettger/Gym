import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { fmtNum, fmtVol } from '../lib/calc'

interface Pt {
  label: string
  value: number
}

/** Gráfico de linha SVG com animação de desenho e leitura por toque */
export function LineChart({
  points,
  color = 'var(--acid)',
  unit = 'kg',
  chartKey = '',
}: {
  points: Pt[]
  color?: string
  unit?: string
  chartKey?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  useEffect(() => setActive(null), [chartKey])

  const H = 230
  const padL = 48
  const padR = 16
  const padT = 18
  const padB = 28
  const n = points.length

  if (!n) return null

  const vals = points.map((p) => p.value)
  let lo = Math.min(...vals)
  let hi = Math.max(...vals)
  if (lo === hi) {
    lo -= Math.max(1, lo * 0.05)
    hi += Math.max(1, hi * 0.05)
  } else {
    const pad = (hi - lo) * 0.12
    lo -= pad
    hi += pad
  }

  const x = (i: number) => (n === 1 ? (padL + (w - padR)) / 2 : padL + (i / (n - 1)) * (w - padL - padR))
  const y = (v: number) => padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB)

  const ticks = [0, 1, 2, 3].map((i) => lo + ((hi - lo) * i) / 3)
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = `${path} L${x(n - 1).toFixed(1)},${H - padB} L${x(0).toFixed(1)},${H - padB} Z`
  const gid = `grad-${chartKey.replace(/[^a-z0-9-]/gi, '')}`

  const idx = active ?? n - 1
  const ax = x(idx)
  const ay = y(points[idx].value)
  const tipW = 116
  const tipX = Math.min(Math.max(ax - tipW / 2, padL - 30), Math.max(padL, w - padR - tipW + 10))
  const xLabels = n <= 2 ? points.map((_, i) => i) : [0, Math.floor((n - 1) / 2), n - 1]

  const onMove = (clientX: number, el: SVGSVGElement) => {
    const r = el.getBoundingClientRect()
    const px = clientX - r.left
    let best = 0
    let bd = Infinity
    for (let i = 0; i < n; i++) {
      const d = Math.abs(x(i) - px)
      if (d < bd) {
        bd = d
        best = i
      }
    }
    setActive(best)
  }

  return (
    <div ref={ref} className="chart-wrap">
      {w > 0 && (
        <svg
          width={w}
          height={H}
          onPointerMove={(e) => onMove(e.clientX, e.currentTarget)}
          onPointerLeave={() => setActive(null)}
          style={{ display: 'block' }}
        >
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((t, i) => (
            <g key={i}>
              <line x1={padL} x2={w - padR} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeDasharray="3 5" />
              <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize="10" fill="var(--faint)" fontFamily="var(--font-mono)">
                {fmtNum(t, 0)}
              </text>
            </g>
          ))}

          {xLabels.map((i) => (
            <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--faint)" fontFamily="var(--font-mono)">
              {points[i].label}
            </text>
          ))}

          <motion.path
            key={`a-${chartKey}`}
            d={area}
            fill={`url(#${gid})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.7 }}
          />
          <motion.path
            key={`l-${chartKey}`}
            d={path}
            fill="none"
            stroke={color}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: 'easeInOut' }}
          />

          {points.map((p, i) => (
            <motion.circle
              key={`${chartKey}-${i}`}
              cx={x(i)}
              cy={y(p.value)}
              r={i === idx ? 5 : 3}
              fill={i === idx ? color : 'var(--surface3)'}
              stroke={color}
              strokeWidth={1.5}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 + (i / n) * 0.9 }}
            />
          ))}

          <line x1={ax} x2={ax} y1={padT} y2={H - padB} stroke={color} strokeOpacity="0.25" />
          <g>
            <rect x={tipX} y={Math.max(2, ay - 46)} width={tipW} height={36} rx={8} fill="var(--surface3)" stroke="var(--line-strong)" />
            <text x={tipX + tipW / 2} y={Math.max(2, ay - 46) + 15} textAnchor="middle" fontSize="9.5" fill="var(--muted)" fontFamily="var(--font-body)" fontWeight="700">
              {points[idx].label}
            </text>
            <text x={tipX + tipW / 2} y={Math.max(2, ay - 46) + 29} textAnchor="middle" fontSize="12.5" fill={color} fontFamily="var(--font-mono)" fontWeight="700">
              {fmtNum(points[idx].value)} {unit}
            </text>
          </g>
        </svg>
      )}
    </div>
  )
}

/** Barras de volume semanal */
export function Bars({ data }: { data: Pt[] }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <div className="bars">
      {data.map((d, i) => (
        <div className={'bar-col' + (i === data.length - 1 ? ' cur' : '')} key={`${d.label}-${i}`}>
          <span className="bar-val">{d.value > 0 ? fmtVol(d.value) : ''}</span>
          <motion.i
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 0.15 + i * 0.05, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            style={{ height: `${Math.max(2.5, (d.value / max) * 72)}%`, transformOrigin: 'bottom' }}
          />
          <span>{d.label}</span>
        </div>
      ))}
    </div>
  )
}
