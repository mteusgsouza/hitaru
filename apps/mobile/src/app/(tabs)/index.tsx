import { Button, EmptyState, SegmentedControl } from '@hitaru/ui';
import { DeckRow } from '@/components/DeckRow';
import { SectionHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { NextTrainingCard, Shortcuts } from '@/features/today/Shortcuts';
import { StudyCard } from '@/features/today/StudyCard';
import { TodayHeader } from '@/features/today/TodayHeader';
import { useTodaySummary } from '@/features/today/useTodaySummary';
import { openScreen } from '@/navigation/openScreen';
import { MODE_LABELS } from '@/shared/labels';

export default function TodayScreen() {
  const { data, error, mode, pickMode } = useTodaySummary();
  if (!data) {
    return (
      <Screen>
        <ScreenStatus error={error} />
      </Screen>
    );
  }
  const { summary, agenda, now } = data;

  return (
    <Screen>
      <TodayHeader now={now} streak={summary.streak} />
      {mode && summary.modes.length > 1 ? (
        <SegmentedControl
          options={summary.modes.map((m) => ({ value: m.template, label: MODE_LABELS[m.template] }))}
          value={mode.template}
          onChange={pickMode}
        />
      ) : null}
      {mode ? (
        <StudyCard mode={mode} />
      ) : (
        <EmptyState
          glyph="浸"
          title="Comece escolhendo um deck"
          message="Seus cards do dia aparecem aqui."
          action={<Button title="Explorar decks" variant="accent" onPress={() => openScreen('/explore')} />}
        />
      )}
      <Shortcuts canWrite={summary.modes.some((m) => m.template === 'writing')} />
      {summary.decks.length > 0 ? (
        <>
          <SectionHeader title="Seus decks" actionLabel="Ver todos" onAction={() => openScreen('/decks')} />
          {summary.decks.slice(0, 3).map((overview) => (
            <DeckRow key={overview.deck.id} overview={overview} />
          ))}
        </>
      ) : null}
      <NextTrainingCard next={agenda.next} now={now} />
    </Screen>
  );
}
