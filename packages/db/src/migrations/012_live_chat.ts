/**
 * Se a pessoa participou do chat de uma live. O cursor volta ao zero para receber de novo a coluna
 * que uma versão anterior ignorou; os gatilhos da 007 já cobrem a tabela.
 */
export const liveChatSchema = `
ALTER TABLE immersion_entries ADD COLUMN joined_chat INTEGER NOT NULL DEFAULT 0;
UPDATE sync_state SET cursor = 0;
`;
