/** Datas são guardadas em milissegundos; listas e objetos livres, em JSON. */
export const initialSchema = `
CREATE TABLE decks (
  id TEXT PRIMARY KEY,
  owner_id TEXT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT NOT NULL,
  visibility TEXT NOT NULL,
  origin_kind TEXT NOT NULL,
  parent_deck_id TEXT,
  parent_version INTEGER,
  version INTEGER NOT NULL,
  new_per_day INTEGER NOT NULL,
  new_scope TEXT NOT NULL,
  reviews_per_day INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  deck_id TEXT NOT NULL,
  guid TEXT NOT NULL,
  expression TEXT NOT NULL,
  reading TEXT NOT NULL,
  meaning TEXT NOT NULL,
  extra TEXT NOT NULL,
  tags TEXT NOT NULL,
  source_note_id TEXT
);
CREATE INDEX notes_by_deck ON notes (deck_id);

CREATE TABLE cards (
  id TEXT PRIMARY KEY,
  note_id TEXT NOT NULL,
  deck_id TEXT NOT NULL,
  template TEXT NOT NULL,
  phase TEXT NOT NULL,
  due INTEGER NOT NULL,
  stability REAL NOT NULL,
  difficulty REAL NOT NULL,
  reps INTEGER NOT NULL,
  lapses INTEGER NOT NULL,
  scheduled_days INTEGER NOT NULL,
  learning_step INTEGER NOT NULL,
  last_review INTEGER,
  suspended INTEGER NOT NULL
);
CREATE INDEX cards_by_deck ON cards (deck_id, template, due);

CREATE TABLE review_logs (
  card_id TEXT NOT NULL,
  deck_id TEXT NOT NULL,
  rating TEXT NOT NULL,
  template TEXT NOT NULL,
  phase_before TEXT NOT NULL,
  reviewed_at INTEGER NOT NULL,
  duration_ms INTEGER NOT NULL
);
CREATE INDEX review_logs_by_date ON review_logs (reviewed_at);

CREATE TABLE training_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  deck_ids TEXT NOT NULL,
  weekdays TEXT NOT NULL,
  time TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  remind_before_minutes INTEGER
);
`;
