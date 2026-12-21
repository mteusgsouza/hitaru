/** Objetivos do perfil e respostas do onboarding (sem conta: um usuário por aparelho). */
export const profileSchema = `
CREATE TABLE goals (
  id TEXT PRIMARY KEY,
  position INTEGER NOT NULL,
  kind TEXT NOT NULL,
  jlpt_level TEXT,
  target_date INTEGER,
  target_count INTEGER,
  interest TEXT
);

CREATE TABLE learner_profile (
  id TEXT PRIMARY KEY,
  declared_level TEXT,
  onboarded_at INTEGER NOT NULL
);
`;
