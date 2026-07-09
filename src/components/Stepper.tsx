import { useEffect, useState } from 'react'
import { round2 } from '../lib/calc'

const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
const parse = (s: string) => parseFloat(s.trim().replace(',', '.'))

/** Campo numérico com botões −/+ — aceita vírgula decimal (2,5) */
export function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  small = false,
  ariaLabel,
}: {
  value: number
  onChange: (n: number) => void
  step?: number
  min?: number
  small?: boolean
  ariaLabel?: string
}) {
  const [txt, setTxt] = useState(fmt(value))

  useEffect(() => {
    const p = parse(txt)
    if (isNaN(p) || Math.abs(p - value) > 1e-9) setTxt(fmt(value))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return (
    <div className={'stepper' + (small ? ' sm' : '')}>
      <button type="button" aria-label="diminuir" onClick={() => onChange(Math.max(min, round2(value - step)))}>
        −
      </button>
      <input
        inputMode="decimal"
        aria-label={ariaLabel}
        value={txt}
        onChange={(e) => {
          const raw = e.target.value
          setTxt(raw)
          const p = parse(raw)
          if (!isNaN(p) && p >= min) onChange(round2(p))
        }}
        onBlur={() => setTxt(fmt(value))}
      />
      <button type="button" aria-label="aumentar" onClick={() => onChange(round2(value + step))}>
        +
      </button>
    </div>
  )
}
