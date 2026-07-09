# FORJA — Diário de Treino e Progressão de Carga

Webapp de academia em PT-BR: registro de treinos, progressão de carga (progressão dupla),
detecção de PRs (1RM estimado por Epley), timer de descanso, planos ABC editáveis e gráficos.
Mobile-first, responsivo (barra inferior no mobile, rail lateral ≥900px).

## Comandos

```
npm run dev      # dev server (porta 5173)
npm run build    # typecheck (tsc -b) + build de produção
npm run preview  # serve o build
```

Preview no Claude Code: launch config `forja-dev` em `.claude/launch.json`.

## Stack

React 19 + TypeScript + Vite · **Motion** (`motion/react`, sucessora do Framer Motion) ·
Zustand com persist (localStorage, chave `forja-storage`). Sem backend — tudo local.

## Estrutura

- `src/lib/types.ts` — modelos (Exercise, Plan, Session, SetLog…)
- `src/lib/exercises.ts` — biblioteca de exercícios com dicas de execução, incremento de carga e descanso sugerido
- `src/lib/calc.ts` — motor de progressão: Epley 1RM, progressão dupla (`suggestNext`), eventos de PR, volume semanal, formatação pt-BR
- `src/lib/store.ts` — Zustand store (planos, sessões, sessão ativa) + planos padrão ABC + seed de dados de exemplo (`demo: true`, removíveis via "Limpar exemplos" na aba Progresso)
- `src/lib/timer.ts` — store do timer de descanso (não persistido) + beep WebAudio
- `src/pages/` — Today (dashboard), Workout (registro de séries), Progress (gráficos), Plans (editor de planos + biblioteca)
- `src/components/` — Nav, RestTimer, Charts (LineChart/Bars em SVG), Stepper, Ticker, Sheet, Icons
- `src/styles.css` — design system completo (tokens em CSS variables)

## Regras de domínio (validadas pelo agente personal-trainer)

- **Progressão dupla**: fechou o topo da faixa de reps em todas as séries → sobe `ex.inc` kg e volta ao piso da faixa; senão mantém a carga e busca mais reps.
- **1RM estimado**: Epley `peso × (1 + reps/30)`; PR = novo máximo de 1RM est. vs. todo o histórico.
- Exercícios de peso corporal: carga 0, progressão por reps (inc 0) ou lastro.
- Descanso: compostos 2–3 min, isolados 60–90 s (default por exercício em `restSug`).

## Identidade visual ("forja industrial")

Dark-first. Tokens em `:root` no `styles.css`: fundo `#070806`, acento verde-ácido `--acid #ceff00`,
âmbar para PRs `--amber`, coral para perigo. Fontes: **Anton** (display, CAIXA ALTA),
**Archivo** (corpo), **Spline Sans Mono** (todos os números — tabular). Texturas: grão de filme
(SVG turbulence em `body::after`), listras diagonais (`.stripes`/`.stripe-bar`).
Números são protagonistas; alvos de toque ≥ 44px. Nunca usar gradiente roxo/Inter/estética genérica.

## Equipe de agentes (`.claude/agents/`)

- `motion-dev` — dev especialista em motion animation (Motion/springs/orquestração)
- `ui-designer` — designer guardião da identidade visual
- `qa-tester` — QA: fluxos críticos, responsividade 375/768/1280, console limpo, persistência
- `personal-trainer` — valida conteúdo de treino (exercícios, faixas de reps, progressão)

## Higgsfield MCP (geração de imagens/vídeos)

`.mcp.json` aponta para `https://mcp.higgsfield.ai/mcp` (transporte HTTP). Na primeira sessão após
aprovar o servidor, autentique quando solicitado (OAuth). Usos planejados: imagem hero do dashboard
(slot: card `.hero` na aba Hoje — hoje é CSS puro, trocar por asset em `public/`), ilustrações de
grupos musculares na biblioteca e vídeos curtos de animação para onboarding/estados vazios.

## Estado atual / próximos passos

- [x] MVP completo: dashboard, treino com progressão, PRs, timer, planos, gráficos, persistência
- [ ] Higgsfield: autenticar e gerar hero + ilustrações
- [ ] PWA (manifest + service worker) para instalar no celular
- [ ] Medidas corporais / peso do usuário
- [ ] Exportar/importar dados (JSON)
