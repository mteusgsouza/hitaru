/**
 * As tabelas que vão para a conta. Para incluir outra, crie numa migração nova os gatilhos dela
 * (veja a 007) e zere `sync_state.cursor`, para receber de novo o que esta versão ignorava.
 * O mesmo vale para uma coluna nova numa destas tabelas.
 */
export const SYNCED_TABLES = [
  'decks',
  'notes',
  'cards',
  'review_logs',
  'training_plans',
  'immersion_entries',
  'captured_phrases',
  'weekly_challenges',
  'immersion_settings',
  'study_settings',
  'goals',
  'learner_profile',
  'mock_exams',
  'anki_sources',
  'anki_notes',
  'anki_cards',
] as const;
