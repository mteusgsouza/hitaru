import type { DeckCategory } from '../decks/Deck';
import type { DeckOverview } from '../progress/DeckOverview';
import { estimatedMinutes } from '../progress/studyTime';
import type { DeckId } from '../shared/ids';
import type { JlptSection, SectionReadiness } from './sections';

export type PlanStep =
  | { kind: 'study'; section: JlptSection; deckId: DeckId; title: string; cards: number; minutes: number }
  | { kind: 'immersion'; section: 'reading' | 'listening'; minutes: number };

/** O JLPT cobra reconhecimento: o plano usa só esse modo. */
export const JLPT_MODE = 'recognition';
const IMMERSION_MINUTES = 15;

const SECTION_OF: Record<DeckCategory, JlptSection> = {
  kana: 'language',
  kanji: 'language',
  vocabulary: 'language',
  other: 'language',
  grammar: 'grammar',
};

function studySteps(overviews: DeckOverview[]): PlanStep[] {
  return overviews.flatMap(({ deck, today }): PlanStep[] => {
    const count = today[JLPT_MODE];
    const cards = count ? count.reviews + count.newCards : 0;
    if (!count || cards === 0) return [];
    const section = SECTION_OF[deck.category];
    return [{ kind: 'study', section, deckId: deck.id, title: deck.title, cards, minutes: estimatedMinutes(count) }];
  });
}

/** Os cards do dia mais um pouco de imersão na habilidade receptiva mais fraca; o ponto fraco vem antes. */
export function buildDailyPlan(overviews: DeckOverview[], sections: SectionReadiness[]): PlanStep[] {
  const readiness = (section: JlptSection) => sections.find((s) => s.section === section)?.readiness ?? 0;
  const section = readiness('listening') <= readiness('reading') ? 'listening' : 'reading';
  const steps: PlanStep[] = [...studySteps(overviews), { kind: 'immersion', section, minutes: IMMERSION_MINUTES }];
  return steps.sort((a, b) => readiness(a.section) - readiness(b.section));
}
