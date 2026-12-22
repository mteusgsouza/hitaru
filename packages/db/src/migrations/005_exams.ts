/** Resultados dos simulados; os acertos por seção ficam em JSON. */
export const examsSchema = `
CREATE TABLE mock_exams (
  id TEXT PRIMARY KEY,
  level TEXT NOT NULL,
  taken_at INTEGER NOT NULL,
  scores TEXT NOT NULL
);
CREATE INDEX mock_exams_by_level ON mock_exams (level, taken_at);
`;
