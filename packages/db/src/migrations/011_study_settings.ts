import { track } from './007_sync';

/**
 * Preferências de estudo, que vão para a conta. O cursor volta ao zero para receber de novo a linha
 * que uma versão anterior ignorou.
 */
export const studySettingsSchema = `
CREATE TABLE study_settings (
  id TEXT PRIMARY KEY,
  new_per_day INTEGER NOT NULL
);
${track('study_settings')}
UPDATE sync_state SET cursor = 0;
`;
