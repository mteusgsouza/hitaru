import type { CatalogDeckSummary, CatalogReader } from '../catalog/CatalogGateway';
import type { SpeechSynthesizer } from '../exercises/SpeechSynthesizer';
import { buildQuestions } from '../jlpt/buildQuestions';
import { examDuration, type MockExam } from '../jlpt/MockExam';
import type { JlptLevel } from '../profile/Goal';
import { DomainError } from '../shared/errors';

/** Decks oficiais marcados com o nível ("n5"): são eles que alimentam o simulado. */
export async function examDecks(catalog: CatalogReader, level: JlptLevel): Promise<CatalogDeckSummary[]> {
  const { decks } = await catalog.search({ officialOnly: true, tag: level.toLowerCase() });
  return decks.filter((deck) => deck.category !== 'kana');
}

export class StartMockExam {
  constructor(private readonly deps: { catalog: CatalogReader; voice: SpeechSynthesizer; random?: () => number }) {}

  async execute(level: JlptLevel): Promise<MockExam> {
    const { catalog, voice, random = Math.random } = this.deps;
    const decks = await examDecks(catalog, level);
    const [audio, ...packages] = await Promise.all([voice.isAvailable(), ...decks.map((d) => catalog.download(d.id))]);
    const questions = buildQuestions(packages, random, audio);
    if (questions.length === 0) throw new DomainError('no_questions', `Ainda não há questões de ${level}.`);
    return { level, questions, durationMs: examDuration(questions) };
  }
}
