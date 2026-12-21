# 05 — Perfil e métricas

Mock: `Profile`, `SignUp` (passos 2 e 3 = onboarding de nível e objetivos).

- Domínio: `Goal` (JLPT com data, minutos de imersão/semana, kanji escritos...), `SkillEstimate` por área (vocabulário, kanji, gramática, leitura, audição, fala).
- Métricas sempre separadas por modo de estudo (o modo é fixo por sessão).
- Casos de uso: `GetProfileSummary`, `GetEvolution(period)`, `SetGoals`, `EstimateJlptReadiness`.
- Onboarding local (nível atual, objetivos, meta diária) sem conta; conta real fica na 08.
- Pronto quando: perfil mostra dados reais do histórico; testes.
