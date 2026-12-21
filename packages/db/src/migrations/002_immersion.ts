/** Diário de imersão, desafio semanal e preferências. */
export const immersionSchema = `
CREATE TABLE immersion_entries (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  episode INTEGER,
  minutes INTEGER NOT NULL,
  comprehension TEXT,
  consumed_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE captured_phrases (
  id TEXT PRIMARY KEY,
  entry_id TEXT NOT NULL,
  text TEXT NOT NULL,
  reading TEXT NOT NULL,
  meaning TEXT NOT NULL,
  timestamp TEXT,
  note_id TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX captured_phrases_by_entry ON captured_phrases (entry_id);

CREATE TABLE weekly_challenges (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  theme TEXT,
  variant INTEGER NOT NULL,
  sentences TEXT NOT NULL
);

CREATE TABLE immersion_settings (
  id TEXT PRIMARY KEY,
  weekly_goal_minutes INTEGER NOT NULL,
  level TEXT NOT NULL
);
`;
