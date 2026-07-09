import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Nav, type Tab } from './components/Nav'
import { RestTimer } from './components/RestTimer'
import { Today } from './pages/Today'
import { Workout } from './pages/Workout'
import { Progress } from './pages/Progress'
import { Plans } from './pages/Plans'

export default function App() {
  const [tab, setTab] = useState<Tab>('hoje')

  return (
    <>
      <Nav tab={tab} setTab={setTab} />
      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            className="page"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {tab === 'hoje' && <Today setTab={setTab} />}
            {tab === 'treino' && <Workout setTab={setTab} />}
            {tab === 'progresso' && <Progress />}
            {tab === 'planos' && <Plans />}
          </motion.div>
        </AnimatePresence>
      </main>
      <RestTimer />
    </>
  )
}
