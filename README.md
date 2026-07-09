# FORJA ⚡

Diário de treino e progressão de carga — webapp mobile-first em PT-BR. Registro de séries,
progressão dupla, detecção de PRs (1RM estimado por Epley), timer de descanso, planos ABC
editáveis e gráficos. Estética "forja industrial / volt": preto profundo + neon.

## Stack

React 19 · TypeScript · Vite · [Motion](https://motion.dev) · Zustand (persist em localStorage).
Sem backend — tudo roda no navegador.

## Rodando localmente

```bash
npm install
npm run dev      # dev server (porta 5173, ou a próxima livre)
npm run build    # typecheck (tsc -b) + build de produção em dist/
npm run preview  # serve o build
```

## Deploy na Vercel

O projeto já vem configurado ([`vercel.json`](vercel.json)):

- **Framework**: Vite (detecção automática)
- **Build**: `npm run build` · **Output**: `dist`

Para publicar: importe o repositório em [vercel.com/new](https://vercel.com/new) e clique em
Deploy — nenhuma variável de ambiente é necessária. Ou, via CLI:

```bash
npm i -g vercel
vercel        # preview
vercel --prod # produção
```

## Estrutura

- `src/lib/` — modelos, biblioteca de exercícios, motor de progressão (`calc.ts`), store (Zustand) e timer
- `src/pages/` — Hoje (dashboard), Treino (registro), Progresso (gráficos), Planos (editor + biblioteca)
- `src/components/` — Nav, RestTimer, Charts, Stepper, Ticker, Sheet, Icons
- `src/styles.css` — design system (tokens em CSS variables)

Documentação técnica completa e regras de domínio em [`CLAUDE.md`](CLAUDE.md).
