import type { GoalProgress, ProfileSummary } from '@hitaru/core';
import { Text } from '@hitaru/ui';
import { SectionHeader } from '@/components/Headers';
import { openScreen } from '@/navigation/openScreen';
import { formatMonthYear } from '@/shared/format';
import { formatMinutes } from '@/shared/immersionLabels';
import { GOAL_CHOICES, INTEREST_LABELS } from '@/shared/profileLabels';
import { GoalRow, type GoalRowProps } from './GoalRow';

const edit = () => openScreen('/goals');

const choice = (value: string) => GOAL_CHOICES.find((c) => c.value === value)!;

function rowOf({ goal, progress, current }: GoalProgress): Omit<GoalRowProps, 'onPress'> {
  if (goal.kind === 'jlpt') {
    const meta = [goal.targetDate ? formatMonthYear(goal.targetDate) : null, `${Math.floor((progress ?? 0) * 100)}%`];
    return { glyph: '試', tone: 'accent', title: `Passar no JLPT ${goal.level}`, meta: meta.filter(Boolean).join(' · '), progress };
  }
  if (goal.kind === 'writtenKanji') {
    const meta = `${current ?? 0}/${goal.target}`;
    return { glyph: '書', tone: 'success', title: `Escrever ${goal.target} kanji`, meta, progress };
  }
  const { glyph, tone } = choice(goal.interest);
  return { glyph, tone, title: INTEREST_LABELS[goal.interest] };
}

/** A meta de imersão, que é a mesma do Diário, e os objetivos: cada um se edita num lugar. */
export function GoalList({ summary }: { summary: ProfileSummary }) {
  const { goals, week } = summary;
  return (
    <>
      <SectionHeader title="Meta da semana" />
      <GoalRow glyph="浸" tone="primary" title={`${formatMinutes(week.goalMinutes)} de imersão por semana`}
        meta={formatMinutes(week.totalMinutes)} progress={week.totalMinutes / week.goalMinutes}
        onPress={() => openScreen('/diary')} />
      <SectionHeader title="Objetivos" actionLabel={goals.length > 0 ? 'Editar' : '+ Novo'} onAction={edit} />
      {goals.length === 0 ? <Text color="textMuted">Nenhum objetivo ainda.</Text> : null}
      {goals.map((item) => (
        <GoalRow key={item.goal.kind === 'interest' ? item.goal.interest : item.goal.kind} {...rowOf(item)}
          onPress={item.goal.kind === 'jlpt' ? () => openScreen('/jlpt') : edit} />
      ))}
    </>
  );
}
