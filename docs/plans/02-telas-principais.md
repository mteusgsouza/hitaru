# 02 — Navegação e telas principais

Abas (Expo Router `(tabs)`): Hoje, Explorar, Diário, Meus decks, Perfil. Mock: `Main`, `Explore`, `DeckDetail`, `Study`, `MyDecks`, `Schedule`, `Themes`, `Jlpt`, `TabBar`.

- Telas finas: lógica em hooks (`useTodaySummary`, `useStudySession`...) que chamam casos de uso via `useServices()`.
- Seed de dev: catálogo fake com decks oficiais (Kana, Kanji N5, Core 2k, Gramática N4) usando `devAdapters`.
- Estudo (flashcard): fila de `GetStudyQueue`, resposta via `AnswerCard`, botões Again/Hard/Good/Easy com o intervalo previsto (`scheduler.preview`).
- Detalhe do deck: adicionar (`AddCatalogDeck`), criar minha versão (`ForkDeck`), escolher modos.
- Agenda: planos de treino + `ScheduleTrainingReminders` (notificações reais ficam na 08).
- Diário e Perfil entram como telas vazias com estado "em breve" até as etapas 04/05.
- Pronto quando: fluxo completo escolher deck → estudar → ver progresso funciona no web e Android, com testes dos hooks.
