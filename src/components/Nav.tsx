import type { ReactElement } from 'react'
import { motion } from 'motion/react'
import { IconBarbell, IconChart, IconClipboard, IconFlame } from './Icons'

export type Tab = 'hoje' | 'treino' | 'progresso' | 'planos'

const TABS: { id: Tab; label: string; Icon: (p: { size?: number }) => ReactElement }[] = [
  { id: 'hoje', label: 'Hoje', Icon: IconFlame },
  { id: 'treino', label: 'Treino', Icon: IconBarbell },
  { id: 'progresso', label: 'Progresso', Icon: IconChart },
  { id: 'planos', label: 'Planos', Icon: IconClipboard },
]

export function Nav({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <nav className="nav">
      <div className="nav-brand">
        FOR<em>JA</em>
        <div className="stripe-bar" />
      </div>
      {TABS.map(({ id, label, Icon }) => (
        <button key={id} className={'nav-item' + (tab === id ? ' on' : '')} onClick={() => setTab(id)}>
          {tab === id && (
            <motion.div layoutId="nav-ind" className="nav-ind" transition={{ type: 'spring', stiffness: 500, damping: 42 }} />
          )}
          <Icon size={21} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
