/**
 * Registro do que mudou no aparelho, para enviar à conta. São gatilhos no banco, e não código nos
 * repositórios, para que nenhuma escrita escape.
 */
const TABLES = [
  'decks', 'notes', 'cards', 'review_logs', 'training_plans', 'immersion_entries', 'captured_phrases',
  'weekly_challenges', 'immersion_settings', 'goals', 'learner_profile', 'mock_exams', 'anki_sources',
  'anki_notes', 'anki_cards',
];

const NOW = `CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)`;

/**
 * Data de uma linha criada agora. O que outro aparelho também cria sozinho (deck do catálogo,
 * sorteio da semana) nasce na data zero: recém-criado, não pode vencer o progresso que já existe.
 */
const BIRTH: Record<string, string> = {
  decks: '0',
  notes: '0',
  cards: 'COALESCE(NEW.last_review, 0)',
  weekly_challenges: `CASE NEW.sentences WHEN '[]' THEN 0 ELSE ${NOW} END`,
};

/** O sorteio é regravado inteiro ao aumentar a quantidade: sem isso, pareceria editado. */
const CHANGED: Record<string, string> = {
  weekly_challenges: `(OLD.type, OLD.theme, OLD.variant, OLD.sentences) IS NOT (NEW.type, NEW.theme, NEW.variant, NEW.sentences)`,
};

function trigger(table: string, event: 'INSERT' | 'UPDATE' | 'DELETE', changedAt: string, condition = 'true') {
  const id = event === 'DELETE' ? 'OLD.id' : 'NEW.id';
  return `
CREATE TRIGGER ${table}_sync_${event.toLowerCase()} AFTER ${event} ON ${table}
WHEN (SELECT applying FROM sync_state) = 0 AND ${condition}
BEGIN
  DELETE FROM sync_changes WHERE table_name = '${table}' AND row_id = ${id};
  INSERT INTO sync_changes (table_name, row_id, changed_at) VALUES ('${table}', ${id}, ${changedAt});
END;`;
}

/** Marca tudo o que já existia e passa a registrar o que mudar. */
export const track = (table: string) => `
INSERT INTO sync_changes (table_name, row_id, changed_at) SELECT '${table}', id, 0 FROM ${table} ORDER BY rowid;
${table === 'review_logs' ? '' : trigger(table, 'INSERT', BIRTH[table] ?? NOW)}
${trigger(table, 'UPDATE', NOW, CHANGED[table])}
${trigger(table, 'DELETE', NOW)}`;

/** Cards do catálogo passam a ter o mesmo id em todo aparelho (`cardIdOf`). */
const CATALOG_CARD = `FROM cards JOIN decks ON decks.id = cards.deck_id WHERE decks.owner_id IS NULL`;
const stableCardIds = ['review_logs', 'anki_cards'].map((table) => `
UPDATE ${table} SET card_id = (SELECT note_id || ':' || template FROM cards WHERE cards.id = ${table}.card_id)
WHERE card_id IN (SELECT cards.id ${CATALOG_CARD});`).join('');

export const syncSchema = `
${stableCardIds}
UPDATE cards SET id = note_id || ':' || template WHERE id IN (SELECT cards.id ${CATALOG_CARD});

ALTER TABLE review_logs ADD COLUMN id TEXT;
UPDATE review_logs SET id = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX review_logs_by_id ON review_logs (id);

CREATE TABLE sync_changes (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  table_name TEXT NOT NULL,
  row_id TEXT NOT NULL,
  changed_at INTEGER NOT NULL,
  UNIQUE (table_name, row_id)
);

CREATE TABLE sync_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  account_id TEXT,
  device_id TEXT,
  cursor INTEGER NOT NULL DEFAULT 0,
  last_synced_at INTEGER,
  applying INTEGER NOT NULL DEFAULT 0
);
INSERT INTO sync_state (id) VALUES (1);
${TABLES.map(track).join('')}

CREATE TRIGGER review_logs_id AFTER INSERT ON review_logs WHEN NEW.id IS NULL
BEGIN
  UPDATE review_logs SET id = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;
`;
