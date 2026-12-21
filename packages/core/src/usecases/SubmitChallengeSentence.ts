import type { ChallengeRepository, ImmersionSettingsRepository } from '../immersion/repositories';
import type { Correction, SentenceCorrector } from '../immersion/SentenceCorrector';
import { DEFAULT_IMMERSION_SETTINGS } from '../immersion/settings';
import type { WeeklyChallenge } from '../immersion/WeeklyChallenge';
import type { Clock } from '../shared/clock';
import { DomainError } from '../shared/errors';
import type { GetWeeklyChallenge } from './GetWeeklyChallenge';

export interface SubmitChallengeSentenceDeps {
  challenge: GetWeeklyChallenge;
  challenges: ChallengeRepository;
  settings: ImmersionSettingsRepository;
  corrector: SentenceCorrector;
  clock: Clock;
}

function clean(text: string): string {
  const sentence = text.trim();
  if (!sentence) throw new DomainError('sentence_required', 'Escreva a frase.');
  return sentence;
}

/** Primeiro `check` mostra a correção; depois `accept` guarda a versão escolhida. */
export class SubmitChallengeSentence {
  constructor(private readonly deps: SubmitChallengeSentenceDeps) {}

  async check(text: string): Promise<Correction> {
    const sentence = clean(text);
    const { level } = (await this.deps.settings.load()) ?? DEFAULT_IMMERSION_SETTINGS;
    return this.deps.corrector.correct(sentence, level);
  }

  async accept(position: number, text: string): Promise<WeeklyChallenge> {
    const sentence = { text: clean(text), writtenAt: this.deps.clock.now() };
    const { items } = await this.deps.challenge.execute();
    const item = items[position];
    if (!item || item.challenge.type !== 'sentences' || item.completed) {
      throw new DomainError('challenge_closed', 'Este desafio não pede mais frases.');
    }
    const next = { ...item.challenge, sentences: [...item.challenge.sentences, sentence] };
    // Guarda o sorteio inteiro: a partir da primeira frase ele não muda mais.
    await this.deps.challenges.saveMany(items.map((i) => (i === item ? next : i.challenge)));
    return next;
  }
}
