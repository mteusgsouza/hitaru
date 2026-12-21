# 03 — Persistência (SQLite)

- Novo `packages/db` com `expo-sqlite`: implementa `DeckRepository`, `NoteRepository`, `CardRepository`, `ReviewLogRepository`, `TrainingPlanRepository`.
- Migrações versionadas (arquivo por versão) e mapeadores linha ↔ entidade separados dos repositórios.
- Testes: mesma suíte de contrato rodando contra in-memory e SQLite (helper `describeRepositoryContract`).
- Trocar `devAdapters` por adaptadores SQLite no container (in-memory fica só para testes).
- Pronto quando: progresso sobrevive a reiniciar o app; checks limpos.
