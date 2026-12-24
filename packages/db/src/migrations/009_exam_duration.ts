/**
 * Tempo gasto no simulado (null nos antigos). O cursor volta ao zero para receber de novo a coluna
 * que uma versão anterior ignorou; os gatilhos da 007 já cobrem a tabela.
 */
export const examDurationSchema = `
ALTER TABLE mock_exams ADD COLUMN duration_ms INTEGER;
UPDATE sync_state SET cursor = 0;
`;
