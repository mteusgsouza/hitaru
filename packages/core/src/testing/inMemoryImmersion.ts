import type { CapturedPhrase } from '../immersion/CapturedPhrase';
import type { ImmersionEntry } from '../immersion/ImmersionEntry';
import type {
  ChallengeRepository,
  ImmersionRepository,
  ImmersionSettingsRepository,
  PhraseRepository,
} from '../immersion/repositories';
import type { ImmersionSettings } from '../immersion/settings';
import type { WeeklyChallenge } from '../immersion/WeeklyChallenge';
import type { CapturedPhraseId, ImmersionEntryId } from '../shared/ids';
import { Store } from './Store';

export class InMemoryImmersionRepository extends Store<ImmersionEntry> implements ImmersionRepository {
  findById = (id: ImmersionEntryId) => this.get(id);
  findAll = () => this.all();
  save = (entry: ImmersionEntry) => this.put(entry);
  delete = (id: ImmersionEntryId) => this.remove(id);
}

export class InMemoryPhraseRepository extends Store<CapturedPhrase> implements PhraseRepository {
  findById = (id: CapturedPhraseId) => this.get(id);
  findByEntry = async (entryId: ImmersionEntryId) => this.where((p) => p.entryId === entryId);
  findAll = () => this.all();
  saveMany = (phrases: CapturedPhrase[]) => this.putMany(phrases);
  deleteMany = (ids: CapturedPhraseId[]) => this.removeMany(ids);
}

export class InMemoryChallengeRepository implements ChallengeRepository {
  private readonly items = new Map<string, WeeklyChallenge>();
  findByWeek = async (week: string) =>
    [...this.items.values()].filter((c) => c.week === week).sort((a, b) => a.position - b.position);
  saveMany = async (challenges: WeeklyChallenge[]) =>
    challenges.forEach((c) => this.items.set(`${c.week}#${c.position}`, c));
}

export class InMemoryImmersionSettingsRepository implements ImmersionSettingsRepository {
  settings: ImmersionSettings | null = null;
  load = async () => this.settings;
  save = async (settings: ImmersionSettings) => void (this.settings = settings);
}
