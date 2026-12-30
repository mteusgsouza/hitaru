import { Button, EmptyState, Text } from '@hitaru/ui';
import { SectionHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { ChallengeCard } from '@/features/diary/ChallengeCard';
import { EntryRow } from '@/features/diary/EntryRow';
import { useDiary } from '@/features/diary/useDiary';
import { WeekCard } from '@/features/diary/WeekCard';
import { openScreen } from '@/navigation/openScreen';

export default function DiaryScreen() {
  const { data, error, setGoal } = useDiary();
  const register = <Button title="Registrar" variant="accent" size="lg" onPress={() => openScreen('/entry/form')} />;

  return (
    <Screen footer={register}>
      <Text variant="caption" color="textMuted">
        O que você viu, ouviu e leu em japonês
      </Text>
      <Text variant="title" accessibilityRole="header">
        Diário
      </Text>
      {!data ? (
        <ScreenStatus error={error} />
      ) : (
        <>
          {error ? <Text color="accent">{error}</Text> : null}
          <WeekCard week={data.week} now={data.now} onGoal={setGoal} />
          <ChallengeCard view={data.challenge} />
          <SectionHeader title="Recentes" />
          {data.week.recent.length === 0 ? (
            <EmptyState glyph="記" title="Nada registrado ainda" message="Viu um episódio ou leu algo? Registre aqui." />
          ) : null}
          {data.week.recent.map((item) => (
            <EntryRow key={item.entry.id} item={item} now={data.now} />
          ))}
        </>
      )}
    </Screen>
  );
}
