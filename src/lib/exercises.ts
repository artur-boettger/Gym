import type { Exercise } from './types'

/**
 * Biblioteca de exercícios — conteúdo validado pelo agente personal-trainer.
 * inc = incremento de carga ao fechar a faixa de reps (progressão dupla).
 */
export const EXERCISES: Exercise[] = [
  // ── PEITO ────────────────────────────────────────────────
  { id: 'supino-reto', nome: 'Supino Reto (Barra)', grupo: 'Peito', tipo: 'composto', equipamento: 'Barra', inc: 2.5, restSug: 180, dica: 'Escápulas retraídas, pés firmes no chão. Desça a barra até o peito com controle e sem quicar.' },
  { id: 'supino-inclinado-halteres', nome: 'Supino Inclinado (Halteres)', grupo: 'Peito', tipo: 'composto', equipamento: 'Halteres', inc: 2, restSug: 120, dica: 'Banco entre 30–45°. Desça até alongar o peitoral sem perder a tensão nos ombros.' },
  { id: 'crucifixo-maquina', nome: 'Crucifixo (Peck Deck)', grupo: 'Peito', tipo: 'isolado', equipamento: 'Máquina', inc: 5, restSug: 90, dica: 'Cotovelos levemente flexionados e fixos. Pense em abraçar um tronco, não em empurrar.' },
  { id: 'crossover', nome: 'Crossover (Polia)', grupo: 'Peito', tipo: 'isolado', equipamento: 'Polia', inc: 2.5, restSug: 90, dica: 'Incline o tronco levemente à frente. Cruze as mãos na frente do corpo e segure 1s no pico.' },
  { id: 'flexao', nome: 'Flexão de Braços', grupo: 'Peito', tipo: 'composto', equipamento: 'Peso corporal', inc: 0, restSug: 90, dica: 'Corpo em prancha rígida. Sem lastro, anote carga 0 e progrida em reps.' },

  // ── COSTAS ───────────────────────────────────────────────
  { id: 'puxada-frontal', nome: 'Puxada Frontal (Polia)', grupo: 'Costas', tipo: 'composto', equipamento: 'Polia', inc: 5, restSug: 120, dica: 'Puxe com os cotovelos, não com as mãos. Peito alto, barra até a altura do queixo/clavícula.' },
  { id: 'remada-curvada', nome: 'Remada Curvada (Barra)', grupo: 'Costas', tipo: 'composto', equipamento: 'Barra', inc: 2.5, restSug: 180, dica: 'Lombar neutra, tronco ~45°. Puxe a barra em direção ao umbigo apertando as escápulas.' },
  { id: 'remada-baixa', nome: 'Remada Baixa (Polia)', grupo: 'Costas', tipo: 'composto', equipamento: 'Polia', inc: 5, restSug: 120, dica: 'Tronco estável — evite balançar. Leve o triângulo até o abdômen e segure 1s.' },
  { id: 'remada-unilateral', nome: 'Remada Unilateral (Halter)', grupo: 'Costas', tipo: 'composto', equipamento: 'Halter', inc: 2, restSug: 90, dica: 'Apoie mão e joelho no banco. Puxe o halter até o quadril, sem girar o tronco.' },
  { id: 'barra-fixa', nome: 'Barra Fixa', grupo: 'Costas', tipo: 'composto', equipamento: 'Peso corporal', inc: 2.5, restSug: 180, dica: 'Pegada pronada um pouco além dos ombros. Sem lastro, anote 0 e progrida em reps.' },

  // ── PERNAS ───────────────────────────────────────────────
  { id: 'agachamento', nome: 'Agachamento Livre (Barra)', grupo: 'Pernas', tipo: 'composto', equipamento: 'Barra', inc: 5, restSug: 180, dica: 'Pés na largura dos ombros, core travado. Desça até quebrar a paralela mantendo a lombar neutra.' },
  { id: 'leg-press', nome: 'Leg Press 45°', grupo: 'Pernas', tipo: 'composto', equipamento: 'Máquina', inc: 10, restSug: 120, dica: 'Desça até ~90° sem tirar o quadril do banco. Não trave os joelhos no topo.' },
  { id: 'cadeira-extensora', nome: 'Cadeira Extensora', grupo: 'Pernas', tipo: 'isolado', equipamento: 'Máquina', inc: 5, restSug: 90, dica: 'Estenda até o fim e segure 1s no topo. Controle a descida em 2–3s.' },
  { id: 'mesa-flexora', nome: 'Mesa Flexora', grupo: 'Pernas', tipo: 'isolado', equipamento: 'Máquina', inc: 5, restSug: 90, dica: 'Quadril colado no banco. Flexione até o final sem arquear a lombar.' },
  { id: 'stiff', nome: 'Stiff (Terra Romeno)', grupo: 'Pernas', tipo: 'composto', equipamento: 'Barra', inc: 5, restSug: 120, dica: 'Empurre o quadril para trás com joelhos semiflexionados. Desça até sentir alongar o posterior.' },
  { id: 'afundo-bulgaro', nome: 'Agachamento Búlgaro', grupo: 'Pernas', tipo: 'composto', equipamento: 'Halteres', inc: 2, restSug: 120, dica: 'Pé de trás no banco. Tronco levemente inclinado à frente para enfatizar glúteo.' },
  { id: 'panturrilha-em-pe', nome: 'Panturrilha em Pé', grupo: 'Pernas', tipo: 'isolado', equipamento: 'Máquina', inc: 5, restSug: 60, dica: 'Amplitude total: alongue embaixo, segure 1–2s no topo. Nada de quicar.' },

  // ── GLÚTEOS ──────────────────────────────────────────────
  { id: 'elevacao-pelvica', nome: 'Elevação Pélvica (Hip Thrust)', grupo: 'Glúteos', tipo: 'composto', equipamento: 'Barra', inc: 5, restSug: 120, dica: 'Queixo recolhido, costelas para baixo. Estenda o quadril até a linha do tronco e contraia forte.' },
  { id: 'cadeira-abdutora', nome: 'Cadeira Abdutora', grupo: 'Glúteos', tipo: 'isolado', equipamento: 'Máquina', inc: 5, restSug: 60, dica: 'Incline o tronco à frente para enfatizar o glúteo médio. Segure 1s na abertura máxima.' },

  // ── OMBROS ───────────────────────────────────────────────
  { id: 'desenvolvimento-halteres', nome: 'Desenvolvimento (Halteres)', grupo: 'Ombros', tipo: 'composto', equipamento: 'Halteres', inc: 2, restSug: 120, dica: 'Core travado, sem arquear a lombar. Suba até estender sem bater os halteres no topo.' },
  { id: 'elevacao-lateral', nome: 'Elevação Lateral', grupo: 'Ombros', tipo: 'isolado', equipamento: 'Halteres', inc: 1, restSug: 60, dica: 'Cotovelos sobem primeiro, como se derramasse uma jarra. Até a linha dos ombros, sem balanço.' },
  { id: 'face-pull', nome: 'Face Pull (Polia)', grupo: 'Ombros', tipo: 'isolado', equipamento: 'Polia', inc: 2.5, restSug: 60, dica: 'Puxe a corda em direção ao rosto abrindo os cotovelos. Ótimo para saúde do ombro.' },

  // ── BÍCEPS ───────────────────────────────────────────────
  { id: 'rosca-direta', nome: 'Rosca Direta (Barra W)', grupo: 'Bíceps', tipo: 'isolado', equipamento: 'Barra W', inc: 2.5, restSug: 90, dica: 'Cotovelos colados no tronco. Sem balançar o corpo — se precisou balançar, a carga está alta.' },
  { id: 'rosca-alternada', nome: 'Rosca Alternada', grupo: 'Bíceps', tipo: 'isolado', equipamento: 'Halteres', inc: 2, restSug: 60, dica: 'Gire o punho (supinação) durante a subida. Desça em 2–3s controlados.' },
  { id: 'rosca-martelo', nome: 'Rosca Martelo', grupo: 'Bíceps', tipo: 'isolado', equipamento: 'Halteres', inc: 2, restSug: 60, dica: 'Pegada neutra, trabalha braquial e antebraço. Cotovelos fixos ao lado do corpo.' },

  // ── TRÍCEPS ──────────────────────────────────────────────
  { id: 'triceps-corda', nome: 'Tríceps na Polia (Corda)', grupo: 'Tríceps', tipo: 'isolado', equipamento: 'Polia', inc: 2.5, restSug: 60, dica: 'Cotovelos fixos ao lado do corpo. Abra a corda no final do movimento e contraia.' },
  { id: 'triceps-testa', nome: 'Tríceps Testa (Barra W)', grupo: 'Tríceps', tipo: 'isolado', equipamento: 'Barra W', inc: 2.5, restSug: 90, dica: 'Desça a barra até a testa com os cotovelos apontando para frente, sem abrir.' },
  { id: 'mergulho', nome: 'Mergulho nas Paralelas', grupo: 'Tríceps', tipo: 'composto', equipamento: 'Peso corporal', inc: 2.5, restSug: 120, dica: 'Tronco vertical para tríceps, inclinado para peito. Sem lastro, anote 0 e progrida em reps.' },

  // ── ABDÔMEN ──────────────────────────────────────────────
  { id: 'abdominal-polia', nome: 'Abdominal na Polia (Corda)', grupo: 'Abdômen', tipo: 'isolado', equipamento: 'Polia', inc: 2.5, restSug: 60, dica: 'De joelhos, enrole a coluna levando os cotovelos aos joelhos. O quadril não se move.' },
  { id: 'elevacao-pernas', nome: 'Elevação de Pernas', grupo: 'Abdômen', tipo: 'isolado', equipamento: 'Peso corporal', inc: 0, restSug: 60, dica: 'Suba as pernas enrolando o quadril no final. Evite arquear a lombar na descida.' },
]

export const GRUPOS: Exercise['grupo'][] = ['Peito', 'Costas', 'Pernas', 'Glúteos', 'Ombros', 'Bíceps', 'Tríceps', 'Abdômen']

export const exerciseById = (id: string) => EXERCISES.find((e) => e.id === id)
