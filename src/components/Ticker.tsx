import { useEffect, useState } from 'react'
import { animate } from 'motion'

/** Número que conta do zero até o valor com easing — usado nas estatísticas */
export function Ticker({
  value,
  format = (n) => Math.round(n).toLocaleString('pt-BR'),
  duration = 1.1,
}: {
  value: number
  format?: (n: number) => string
  duration?: number
}) {
  const [disp, setDisp] = useState(0)
  useEffect(() => {
    const ctrl = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisp(v),
    })
    return () => ctrl.stop()
  }, [value, duration])
  return <span className="mono">{format(disp)}</span>
}
