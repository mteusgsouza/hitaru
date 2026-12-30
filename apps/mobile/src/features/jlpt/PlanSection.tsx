import { JLPT_MODE, type JlptDashboard, type PlanStep } from '@hitaru/core';
import { ListItem } from '@hitaru/ui';
import { SectionHeader } from '@/components/Headers';
import { FeedbackBox } from '@/components/FeedbackBox';
import { openScreen } from '@/navigation/openScreen';
import { plural } from '@/shared/format';
import { SECTION_LABELS } from '@/shared/jlptLabels';

const GLYPHS = { language: '語', grammar: '文', reading: '読', listening: '聴' } as const;

function openStep(step: PlanStep) {
  if (step.kind === 'immersion') return openScreen('/entry/form');
  openScreen({ pathname: '/study', params: { mode: JLPT_MODE, deckId: step.deckId } });
}

const titleOf = (step: PlanStep) => {
  if (step.kind === 'study') return step.title;
  return step.section === 'reading' ? 'Ler algo em japonês' : 'Ouvir algo em japonês';
};

const metaOf = (step: PlanStep) =>
  step.kind === 'study' ? `${plural(step.cards, 'card', 'cards')} · ~${step.minutes} min` : `${step.minutes} min · registre no diário`;

/** O que fazer hoje, com o ponto fraco primeiro. */
export function PlanSection({ view }: { view: JlptDashboard }) {
  const { plan, planMinutes, weakest } = view;
  return (
    <>
      {weakest ? <FeedbackBox tone="error" title={`Ponto fraco: ${SECTION_LABELS[weakest].pt}`} /> : null}
      <SectionHeader title={`Plano do dia · ${planMinutes} min`} />
      {plan.map((step) => (
        <ListItem
          key={step.kind === 'study' ? step.deckId : step.kind}
          glyph={GLYPHS[step.section]}
          title={titleOf(step)}
          meta={metaOf(step)}
          onPress={() => openStep(step)}
        />
      ))}
    </>
  );
}
