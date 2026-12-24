import type { CapturedPhraseId, ImmersionEntryId } from '../shared/ids';
import type { CapturedPhrase } from './CapturedPhrase';
import type { ImmersionEntry } from './ImmersionEntry';
import type { ImmersionSettings } from './settings';
import type { WeeklyChallenge } from './WeeklyChallenge';

export interface ImmersionRepository {
  findById(id: ImmersionEntryId): Promise<ImmersionEntry | null>;
  /** Na ordem em que foram registrados. */
  findAll(): Promise<ImmersionEntry[]>;
  save(entry: ImmersionEntry): Promise<void>;
  delete(id: ImmersionEntryId): Promise<void>;
}

export interface PhraseRepository {
  findById(id: CapturedPhraseId): Promise<CapturedPhrase | null>;
  findByEntry(entryId: ImmersionEntryId): Promise<CapturedPhrase[]>;
  /** Na ordem de captura. */
  findAll(): Promise<CapturedPhrase[]>;
  saveMany(phrases: CapturedPhrase[]): Promise<void>;
  deleteMany(ids: CapturedPhraseId[]): Promise<void>;
}

export interface ChallengeRepository {
  /** Na ordem do sorteio. */
  findByWeek(week: string): Promise<WeeklyChallenge[]>;
  /** Todas as semanas, da mais antiga para a mais recente. */
  findAll(): Promise<WeeklyChallenge[]>;
  /** Insere ou atualiza pela semana e posição. */
  saveMany(challenges: WeeklyChallenge[]): Promise<void>;
}

export interface ImmersionSettingsRepository {
  /** null enquanto o usuário não mudou nada. */
  load(): Promise<ImmersionSettings | null>;
  save(settings: ImmersionSettings): Promise<void>;
}
