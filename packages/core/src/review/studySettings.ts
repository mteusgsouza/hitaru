/** Preferências de estudo: as mesmas em todos os decks e aparelhos da conta. */
export interface StudySettings {
  /** Cards novos por dia em cada deck; o `newScope` do deck diz se contam por modo ou no deck inteiro. */
  newPerDay: number;
}

export const DEFAULT_STUDY_SETTINGS: StudySettings = { newPerDay: 10 };

export const MAX_NEW_PER_DAY = 100;

export interface StudySettingsRepository {
  /** null enquanto o usuário não mudou nada. */
  load(): Promise<StudySettings | null>;
  save(settings: StudySettings): Promise<void>;
}
