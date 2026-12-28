# Hitaru (浸る)

App de japonês estilo Anki, com foco no hábito de imersão (consumir conteúdo japonês todo dia);
os cards e exercícios são o apoio. Mobile primeiro, também web e desktop. Fale com o usuário em pt-BR.

## Onde está o quê

- `packages/core` — domínio + casos de uso, TS puro. Portas (interfaces) em `src/{decks,cards,review,catalog,training}`, casos de uso em `src/usecases`, fakes em `src/testing` (`@hitaru/core/testing`).
- `packages/srs-fsrs` — adaptador FSRS-6 da porta `SrsScheduler`.
- `packages/db` — SQLite local e migrações; `packages/cloud` — conta, sync e catálogo (Supabase), com o SQL do servidor em `supabase/migrations`.
- `packages/jisho` — dicionário online (Jisho); no site e no desktop passa pela função `apps/mobile/api/jisho.ts`.
- `packages/jmdict` — dicionário offline: palavras comuns do JMdict em português, carregadas só na primeira busca. Licença e atualização em `NOTICE.md`.
- `packages/ui` — design system: `theme/` (palette → tokens → temas, `makeStyles`) e `components/`.
- `apps/mobile` — Expo Router (`src/app/` = telas), composição em `src/di/container.ts`. Leia `apps/mobile/AGENTS.md` antes de mexer em Expo.
- `apps/desktop` — Tauri: empacota o build web do Expo (`src-tauri/tauri.conf.json` tem os cabeçalhos que o SQLite exige).
- `docs/mock/*.dc.html` — mock aprovado (HTML com estilos inline; leia como especificação visual).
- `docs/plans/STATUS.md` — status geral; `docs/plans/NN-*.md` — plano de cada etapa. Leia só o plano da etapa atual.

## Regras de código

- SOLID / hexagonal: `core` não importa React, Expo nem libs concretas (ESLint bloqueia). Adaptadores entram só pelo `di/container.ts`.
- Arquivos ≤ 200 linhas, funções ≤ 60, sem duplicação: extraia helpers/componentes.
- Tudo testável: casos de uso recebem dependências no construtor e têm teste (vitest + `makeTestContext`); componentes testados com `renderWithTheme` (jest, RNTL v14).
- Estilo só por tokens do tema (`makeStyles`, `theme.colors.*`), nunca cor solta. Novas cores entram na paleta e passam no teste de contraste.
- Dependências Expo: `npx expo install`, nunca versão manual.
- Antes de concluir: `pnpm test`, `pnpm typecheck`, `pnpm lint` limpos.

## Regras de produto

- Modo de estudo é escolhido antes da sessão e fica fixo nela (métricas por modo não se misturam).
- Não mostrar ao usuário final avisos internos/jurídicos (ex.: "fonte obrigatória").
- Direitos autorais: o app não hospeda trechos, imagens ou clipes de obras. Frases de obras só como texto digitado pelo usuário em decks privados; decks oficiais usam frases originais. Citar o nome da obra é ok.

## Fluxo

- Cada etapa de `docs/plans/` roda numa sessão própria: faça só a etapa pedida, marque em `STATUS.md` com uma linha do que foi feito e pare (não comece a próxima).
- Commit só com aprovação do usuário (um commit por etapa).
