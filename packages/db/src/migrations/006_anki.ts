/** Ligação com o Anki: tipos de nota, notas e cards como vieram ficam em JSON, para voltar iguais. */
export const ankiSchema = `
ALTER TABLE review_logs ADD COLUMN interval_ms INTEGER;
CREATE INDEX review_logs_by_deck ON review_logs (deck_id);
CREATE INDEX notes_by_guid ON notes (guid);

CREATE TABLE anki_sources (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL
);

CREATE TABLE anki_notes (
  id TEXT PRIMARY KEY,
  deck_id TEXT NOT NULL,
  data TEXT NOT NULL
);
CREATE INDEX anki_notes_by_deck ON anki_notes (deck_id);

CREATE TABLE anki_cards (
  id TEXT PRIMARY KEY,
  deck_id TEXT NOT NULL,
  card_id TEXT,
  data TEXT NOT NULL
);
CREATE INDEX anki_cards_by_deck ON anki_cards (deck_id);
`;
