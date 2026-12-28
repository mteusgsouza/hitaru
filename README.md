<div align="center">

<img src="docs/logo.svg" alt="Hitaru: sol nascendo sobre o mar" width="128" />

# Hitaru 浸る

**Mergulhe no japonês um pouco todo dia.**

Android · iOS · Web · Desktop

Versão 1.1.0 · [O que mudou](CHANGELOG.md)

</div>

*Hitaru* (浸る) é "mergulhar", "ficar imerso". O app ajuda brasileiros a aprender japonês criando o hábito da
**imersão**: consumir conteúdo em japonês todos os dias. Os cards e os exercícios são o apoio.

```
assistir, ler ou ouvir  →  registrar no diário  →  guardar frases  →  virar cards  →  revisar
```

## Conceitos

- **Imersão primeiro.** O dia começa pelo que você assistiu, leu ou ouviu. Séries, animes, vídeos, lives,
  mangás, livros e áudios contam para a meta da semana.
- **Repetição espaçada.** Cada card volta perto da hora em que seria esquecido, com o algoritmo FSRS-6.
- **Um modo por sessão.** Você escolhe o que treinar antes de começar, e cada habilidade tem seu próprio progresso.
- **Funciona offline.** Tudo fica no aparelho. A conta sincroniza, e só o primeiro acesso precisa de internet.
- **Seus dados são seus.** Os decks entram e saem no formato do Anki, com agendamento e histórico.

## Funcionalidades

### Imersão

- Diário com registro de sessões, da participação no chat das lives e das frases encontradas
- Deck criado a partir das próprias frases
- Meta semanal de minutos, sequência de dias e desafios da semana

### Estudo

| Modo | O que treina |
|---|---|
| Reconhecer | Do japonês para a leitura e o significado |
| Lembrar | Do significado para o japonês |
| Escrever | Desenhar os caracteres na ordem dos traços |
| Falar | Dizer a resposta em japonês |
| Ouvir | Entender só de ouvido |
| Montar | Formar a frase com peças |
| Relacionar | Achar sinônimos, opostos e palavras que andam juntas |

- Preparação para o JLPT: prontidão por seção, plano do dia e simulado N5 e N4
- Dicionário com busca em japonês, letras latinas ou português: mais de 22 mil palavras sem internet, completadas pelo Jisho
- Agenda de treinos com lembretes no celular
- Perfil com nível estimado, evolução e objetivos
- Relatórios de horas com calendário de estudo e exportação em CSV e PDF

### Decks

- **Oficiais, em português:** hiragana e katakana, vocabulário, kanji e gramática N5 e N4, e frases do dia a dia
- **Variações:** kana fora de ordem e parecidos, kanji por partes, contadores, conjugações, keigo, provérbios e mais
- **Para ampliar o vocabulário:** sinônimos, antônimos e palavras que andam juntas
- **Por tema:** 18 assuntos, como anime e mangá, viagem, trabalho, comida, onomatopeias, placas e lendas
- **Seus:** crie do zero ou faça a sua versão de um deck pronto
- **Da comunidade:** publique, encontre e receba atualizações sem perder o progresso
- **Anki:** importe e exporte `.apkg` e sincronize com o Anki

### Conta e aparência

- Conta por e-mail, confirmada por código, com sincronização entre aparelhos
- Configurações num lugar só: tema, metas, cards novos por dia, desafios e lembretes
- Temas claro e escuro, ou o do sistema
- No desktop, navegação lateral e atalhos de teclado

## Tecnologias

| Área | Tecnologia |
|---|---|
| App | Expo 58, React Native, React 19, Expo Router |
| Desktop | Tauri 2 (Rust) |
| Linguagem | TypeScript 6 |
| Dados locais | SQLite (`expo-sqlite`) |
| Conta, sync e catálogo | Supabase (Postgres e Auth) |
| Repetição espaçada | FSRS-6 (`ts-fsrs`) |
| Escrita | Skia e traços do KanjiVG |
| Voz | `expo-speech` e `expo-speech-recognition` |
| Testes | Vitest, Jest e React Native Testing Library |
| Monorepo | pnpm workspaces |

## Arquitetura

Arquitetura hexagonal: o domínio não conhece React, Expo nem banco de dados. Ele define portas (interfaces), e os
adaptadores são ligados num único lugar, `apps/mobile/src/di/container.ts`.

```
apps/
  mobile/        App Expo: telas, navegação e composição
  desktop/       Tauri: o build web numa janela de computador
packages/
  core/          Domínio e casos de uso em TypeScript puro
  srs-fsrs/      Repetição espaçada
  db/            SQLite local e migrações
  cloud/         Conta, sincronização e catálogo
  anki-io/       Leitura e escrita de .apkg
  jisho/         Busca no dicionário online
  jmdict/        Dicionário offline em português, com dados do JMdict
  handwriting/   Traços e correção da escrita
  ui/            Design system: paleta, tokens, temas e componentes
supabase/        SQL do servidor
docs/            Mock aprovado e planos de cada etapa
```

## Como rodar

Com Node.js e pnpm instalados:

```bash
pnpm install
pnpm dev          # Expo: "a" abre no Android, "w" na web
```

Para usar conta, sincronização e decks da comunidade, copie `apps/mobile/.env.example` para `apps/mobile/.env.local`
e preencha com os dados do seu projeto Supabase.

Para o Android, com uma conta no [Expo](https://expo.dev), dentro de `apps/mobile`:

```bash
npx eas-cli@latest build -p android -e development   # app de desenvolvimento, usado com "pnpm dev"
npx eas-cli@latest build -p android -e preview       # APK que funciona sozinho
```

No desktop, com o [Rust](https://rustup.rs) instalado (no Windows, também as Build Tools do Visual Studio com C++):

```bash
pnpm --filter @hitaru/desktop dev
pnpm --filter @hitaru/desktop build
```

Verificações:

```bash
pnpm test
pnpm typecheck
pnpm lint
```

## Roadmap

- [x] Diário de imersão, metas e desafios
- [x] Sete modos de estudo e preparação para o JLPT
- [x] Decks oficiais N5 e N4 e decks por tema
- [x] Criação de decks e catálogo da comunidade
- [x] Integração com o Anki
- [x] Conta e sincronização
- [x] Versão desktop
- [x] Dicionário integrado, também sem internet
- [x] Relatórios e calendário de estudo
- [ ] Entrar com Google e Apple
- [ ] Correção de frases do diário
- [ ] Frases de exemplo em todo o vocabulário N5 e N4
- [ ] Imagens e áudios nos decks importados do Anki
- [ ] Atualização automática no desktop

O andamento de cada etapa está em [docs/plans/STATUS.md](docs/plans/STATUS.md).

## Créditos

- Seleção de vocabulário e kanji: [Jonathan Waller, JLPT Resources](https://www.tanos.co.uk/jlpt/) (CC BY), com
  tradução e adaptação do Hitaru
- Dicionário: [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project), do Electronic Dictionary
  Research and Development Group (CC BY-SA 4.0), com seleção e tradução do Hitaru
- Busca do dicionário na internet: [Jisho](https://jisho.org/about)
- Traços dos caracteres: [KanjiVG](https://kanjivg.tagaini.net), de Ulrich Apel (CC BY-SA 3.0)
