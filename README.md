# Hitaru 浸る

App de japonês com foco no hábito de **imersão**: consumir conteúdo japonês todo dia, registrar no
diário o que foi visto ou lido e transformar frases em cards. A repetição espaçada (compatível com
o Anki) e os exercícios são o apoio. Mobile primeiro (Android e iOS), também web e desktop (Tauri),
com um único código.

## Estrutura

```
apps/
  mobile/            Expo (Android, iOS, Web). Só telas, navegação e composição.
    src/app/         Rotas do Expo Router (cada arquivo = uma tela)
    src/di/          Composition root: liga casos de uso aos adaptadores
  desktop/           Tauri: o build web do Expo numa janela de Windows, macOS ou Linux
packages/
  core/              Domínio + casos de uso. TS puro, sem React/Expo/libs concretas.
    src/decks|cards|review|catalog|training   Entidades e PORTAS (interfaces)
    src/usecases/    AddCatalogDeck, ForkDeck, GetStudyQueue, AnswerCard, PublishDeck, ScheduleTrainingReminders
    src/testing/     Repositórios em memória, fakes e fixtures (import "@hitaru/core/testing")
  srs-fsrs/          Adaptador da porta SrsScheduler com FSRS-6 (mesmo modelo do Anki)
  handwriting/       Traços (KanjiVG, ver NOTICE.md) e correção da escrita
  db/                Repositórios SQLite (expo-sqlite) e migrações versionadas
  cloud/             Conta, sync e catálogo da comunidade (Supabase); o SQL do servidor fica em supabase/migrations
  ui/                Design system: paleta → tokens semânticos → temas → componentes
```

### Regras de arquitetura

- **Dependency Inversion**: o `core` define portas (`DeckRepository`, `SrsScheduler`,
  `CatalogGateway`, `ReminderScheduler`...). Implementações ficam em pacotes/adaptadores e são
  injetadas **só** em `apps/mobile/src/di/container.ts`. O ESLint bloqueia imports de
  React/Expo/ts-fsrs dentro do `core`.
- **Arquivos curtos**: `max-lines` 200 e `max-lines-per-function` 60 no ESLint.
- **Testável por padrão**: casos de uso recebem dependências pelo construtor; testes usam
  `makeTestContext()` com tudo em memória. Componentes usam `renderWithTheme()`.

### Decks: oficiais, pessoais e compartilhados

| Origem (`Deck.origin`) | Dono | Editável | Como surge |
|---|---|---|---|
| `official` | nenhum | não | Catálogo → `AddCatalogDeck` |
| `fork` | usuário | sim | "Criar minha versão" → `ForkDeck` (mantém progresso, novo GUID, `sourceNoteId` aponta pro original) |
| `original` | usuário | sim | "Novo deck" → `createOriginalDeck` |

Decks do usuário podem ser compartilhados com `PublishDeck` (`visibility: 'public'`, versão
incrementada a cada republicação), menos os importados do Anki e as frases do diário.

### Temas

Componentes nunca usam cores diretas: usam tokens semânticos (`theme.colors.accent`,
`surface`, `textMuted`...). Para criar um tema, crie um mapa de cores com `createTheme()` e
registre em `packages/ui/src/theme/themes.ts`. O teste `themes.test.ts` falha se algum par
texto/fundo ficar abaixo do contraste WCAG AA (4.5:1).

```tsx
const useStyles = makeStyles((t) => ({
  card: { backgroundColor: t.colors.surface, borderRadius: t.radii.lg, padding: t.spacing(4) },
}));
```

## Comandos

```bash
pnpm install
pnpm dev          # Expo (a = Android, w = web)
pnpm test         # vitest (core, srs-fsrs, db) + jest (ui)
pnpm typecheck
pnpm lint
```

### Desktop

Precisa do [Rust](https://rustup.rs) e, no Windows, das Build Tools do Visual Studio (C++).

```bash
pnpm --filter @hitaru/desktop dev     # janela com o servidor do Expo (porta 8081)
pnpm --filter @hitaru/desktop build   # instalador em apps/desktop/src-tauri/target/release/bundle
```

Não mude `identifier` nem `useHttpsScheme` em `tauri.conf.json` depois de publicar: os dados do
usuário ficam ligados a eles.

## Próximos passos

O plano por etapas está em [`docs/plans/`](docs/plans/); o andamento, em
[`docs/plans/STATUS.md`](docs/plans/STATUS.md).
