/** Vários desafios por semana, que podem ser desligados ou ter a quantidade escolhida. */
export const challengesSchema = `
DROP TABLE weekly_challenges;
CREATE TABLE weekly_challenges (
  id TEXT PRIMARY KEY,
  week TEXT NOT NULL,
  position INTEGER NOT NULL,
  type TEXT NOT NULL,
  theme TEXT,
  variant INTEGER NOT NULL,
  sentences TEXT NOT NULL
);
CREATE INDEX weekly_challenges_by_week ON weekly_challenges (week, position);

ALTER TABLE immersion_settings ADD COLUMN challenges_enabled INTEGER NOT NULL DEFAULT 1;
ALTER TABLE immersion_settings ADD COLUMN challenge_count INTEGER;
`;
