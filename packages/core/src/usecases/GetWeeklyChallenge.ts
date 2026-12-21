import type {
  ChallengeRepository,
  ImmersionRepository,
  ImmersionSettingsRepository,
  PhraseRepository,
} from '../immersion/repositories';
import {
  CHALLENGES_PER_LEVEL,
  DEFAULT_IMMERSION_SETTINGS,
  type ImmersionSettings,
} from '../immersion/settings';
import {
  CHALLENGE_TARGETS,
  drawChallenges,
  wordsUsed,
  type ChallengeTargets,
  type WeeklyChallenge,
} from '../immersion/WeeklyChallenge';
import type { ReviewLogRepository } from '../review/ReviewLog';
import type { Clock } from '../shared/clock';
import { addDays, startOfWeek, weekId } from '../shared/week';

export interface ChallengeItem {
  challenge: WeeklyChallenge;
  /** Palavras do diário usadas nas frases deste desafio. */
  used: string[];
  completed: boolean;
}

export interface ChallengeView {
  settings: ImmersionSettings;
  /** Desafios desta semana; vazio quando desligados. */
  items: ChallengeItem[];
  targets: ChallengeTargets;
  /** Palavras recentes do diário, para usar nas frases. */
  words: string[];
  /** Respostas de cards nesta semana. */
  cardsDone: number;
}

export interface GetWeeklyChallengeDeps {
  challenges: ChallengeRepository;
  immersion: ImmersionRepository;
  phrases: PhraseRepository;
  settings: ImmersionSettingsRepository;
  reviewLogs: ReviewLogRepository;
  clock: Clock;
}

const ACTIVITY_DAYS = 14;
const WORD_LIMIT = 5;

/** Os desafios extras da semana (não têm relação com a meta de minutos). */
export class GetWeeklyChallenge {
  constructor(private readonly deps: GetWeeklyChallengeDeps) {}

  async execute(): Promise<ChallengeView> {
    const now = this.deps.clock.now();
    const settings = { ...DEFAULT_IMMERSION_SETTINGS, ...(await this.deps.settings.load()) };
    const targets = CHALLENGE_TARGETS[settings.level];
    const count = settings.challengeCount ?? CHALLENGES_PER_LEVEL[settings.level];
    const drawn = settings.challengesEnabled ? await this.current(now, count) : [];
    const texts = (await this.deps.phrases.findAll()).map((p) => p.text).reverse();
    const words = [...new Set(texts)].slice(0, WORD_LIMIT);
    const cardsDone = (await this.deps.reviewLogs.listSince(startOfWeek(now))).length;
    const items = drawn.map((challenge) => ({
      challenge,
      used: wordsUsed(words, challenge.sentences),
      completed:
        challenge.type === 'extraCards' ? cardsDone >= targets.cards : challenge.sentences.length >= targets.sentences,
    }));
    return { settings, items, targets, words, cardsDone };
  }

  /** Os já sorteados, completando se a quantidade aumentou. Sem atividade ainda, não fixa o sorteio. */
  private async current(now: Date, count: number): Promise<WeeklyChallenge[]> {
    const week = weekId(now);
    const saved = await this.deps.challenges.findByWeek(week);
    if (saved.length >= count) return saved.slice(0, count);

    const since = addDays(now, -ACTIVITY_DAYS);
    const entries = (await this.deps.immersion.findAll()).filter((e) => e.consumedAt >= since);
    const studiedCards = (await this.deps.reviewLogs.listSince(since)).length > 0;
    const activity = { kinds: entries.map((e) => e.kind), studiedCards };
    const challenges = drawChallenges(week, activity, count, saved);
    if (entries.length > 0 || studiedCards) await this.deps.challenges.saveMany(challenges);
    return challenges;
  }
}
