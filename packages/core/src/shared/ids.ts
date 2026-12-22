/** Tipos nominais: impedem passar um DeckId onde se espera um CardId. */
type Brand<T, B extends string> = T & { readonly __brand: B };

export type UserId = Brand<string, 'UserId'>;
export type DeckId = Brand<string, 'DeckId'>;
export type NoteId = Brand<string, 'NoteId'>;
export type CardId = Brand<string, 'CardId'>;
export type TrainingPlanId = Brand<string, 'TrainingPlanId'>;
export type ImmersionEntryId = Brand<string, 'ImmersionEntryId'>;
export type MockExamId = Brand<string, 'MockExamId'>;
export type CapturedPhraseId = Brand<string, 'CapturedPhraseId'>;

/** Porta para geração de ids (UUID no app, sequencial nos testes). */
export interface IdGenerator {
  next(): string;
}
