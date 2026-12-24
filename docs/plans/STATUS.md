# Status geral

Legenda: ✅ feito · 🔄 em andamento · ⏳ pendente

| Etapa | Plano | Status | Notas |
|---|---|---|---|
| Base | — | ✅ | Monorepo, core (6 casos de uso), FSRS-6, UI com temas, app Expo em branco. 48 testes. |
| Mock | `docs/mock/` | ✅ | 18 telas aprovadas + marca Hitaru. |
| 00 Renomear para Hitaru | 00-renomear.md | ✅ | Pacotes `@hitaru/*`, app Hitaru, README com foco em imersão. 48 testes, typecheck e lint limpos. |
| 01 Fundação visual | 01-fundacao-visual.md | ✅ | Fontes Inter/Noto Serif JP, novos tokens, 9 componentes, `HitaruLogo`, `HitaruLoader` e vitrine em `/_dev` (conferida na web; falta ver em aparelho). |
| 02 Navegação e telas principais | 02-telas-principais.md | ✅ | 5 abas, Explorar, detalhe do deck, estudo por modo, Meus decks e Agenda sobre seed em memória; hooks testados. Limite de novos por modo (padrão) ou por deck, escolhido no detalhe do deck. Fluxo conferido na web; falta Android. Temas/JLPT, card rápido, novo deck e importação ficaram fora. |
| 03 Persistência SQLite | 03-persistencia.md | ✅ | `@hitaru/db` (expo-sqlite, migrações versionadas) no lugar do in-memory; contrato dos repositórios em memória e SQLite (`node:sqlite`). Progresso sobrevive ao recarregar na web; falta ver em Android/iOS. Catálogo e lembretes seguem provisórios em memória. |
| 04 Diário de imersão | 04-diario.md | ✅ | Registrar → capturar frases → criar deck → estudar; meta semanal de minutos (padrão 1h, editável) e, à parte, desafios extras sorteados pela atividade (1/2/3 por nível, ajustável até 7 ou desligável); migrações `002` e `003`; web em uma aba por vez, com aviso. Conferido na web; falta Android/iOS. Dicionário e correção são fakes; ditado por voz, "Pular" e apagar registro/frase ficaram fora. |
| 05 Perfil e métricas | 05-perfil-metricas.md | ✅ | Onboarding local, perfil (estimativas por modo, evolução, objetivos) e editor de objetivos; migração `004`. Testes, typecheck e lint limpos. Onboarding e perfil conferidos na web; falta Android/iOS. Ficaram fora: nome/avatar, estimativa de fala e conta. |
| 06 Modos de estudo | 06-modos.md | ✅ | Escrever (`@hitaru/handwriting` com KanjiVG, canvas Skia), Falar (`expo-speech-recognition`), Montar e JLPT (prontidão por seção, plano do dia, simulado); migração `005`. Outros modos podem ser ligados em decks já adicionados. Conferido na web, com a fala simulada (o painel bloqueia o microfone); falta microfone real e Android/iOS, e Falar exige dev build. Simulado só com conteúdo N5 e N4. Ficaram fora: áudio ("Ouvir" e seção de audição). |
| 07 Integração Anki | 07-anki.md | ✅ | `@hitaru/anki-io` lê e grava `.apkg` (formatos atual e antigos) mantendo GUIDs, agendamento e histórico; telas de importar/exportar e botão de sincronizar; migração `006`. Conferido na web, com ida e volta idêntica, num deck real do AnkiWeb (7.734 notas, 5 respostas dadas no app) e num gerado (60 mil respostas). Sem teste real: histórico criado no próprio Anki, AnkiConnect, AnkiDroid (módulo Kotlin nunca compilado) e arquivos em Android/iOS. Ficaram fora: imagens e áudios; no AnkiDroid só se enviam respostas (não há acesso ao histórico); modos que o tipo de nota original não tem ficam só no app. |
| 08 Conta e sync | 08-conta-sync.md | ✅ | `@hitaru/cloud` (Supabase): conta por e-mail, "usar sem conta" com migração depois e sync automático de todo o progresso; migração `007` e SQL em `supabase/migrations`. Conferido na web entre dois "aparelhos", contra um servidor local de teste com o mesmo SQL. Falta aplicar no projeto Supabase real e ver em Android/iOS. Ficaram fora: Apple/Google, recuperar senha e apagar conta. |
| 08b Catálogo remoto | 08b-catalogo.md | ⏳ | Catálogo real, publicar decks e denúncias. |
| 08c Notificações | 08c-notificacoes.md | ⏳ | Lembretes e desafio da semana. |
| 09 Desktop | 09-desktop.md | ⏳ | |
