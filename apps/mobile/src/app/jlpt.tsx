import { examScore, type JlptDashboard } from '@hitaru/core';
import { Button, Text } from '@hitaru/ui';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { JlptHeader, LevelPicker } from '@/features/jlpt/JlptHeader';
import { PlanSection } from '@/features/jlpt/PlanSection';
import { ReadinessCard } from '@/features/jlpt/ReadinessCard';
import { useJlpt } from '@/features/jlpt/useJlpt';
import { openScreen } from '@/navigation/openScreen';
import { formatDay, percent } from '@/shared/format';

export default function JlptScreen() {
  const { data, error, pickLevel } = useJlpt();
  return (
    <Screen edges={['top', 'bottom']} footer={data ? <ExamAction view={data} /> : null}>
      <BackHeader />
      {error && data ? <Text color="accent">{error}</Text> : null}
      {data ? (
        <>
          <JlptHeader view={data} />
          <LevelPicker value={data.level} onChange={pickLevel} />
          <ReadinessCard view={data} />
          <PlanSection view={data} />
        </>
      ) : (
        <ScreenStatus error={error} />
      )}
    </Screen>
  );
}

function ExamAction({ view }: { view: JlptDashboard }) {
  const { level, lastExam, examAvailable } = view;
  const last = lastExam ? `Último simulado: ${percent(examScore(lastExam.scores))} · ${formatDay(lastExam.takenAt)}` : null;
  return (
    <>
      <Button
        title={examAvailable ? `Fazer simulado ${level}` : `Simulado ${level} em breve`}
        size="lg"
        disabled={!examAvailable}
        onPress={() => openScreen({ pathname: '/exam', params: { level } })}
      />
      {last ? (
        <Text variant="caption" color="textMuted">
          {last}
        </Text>
      ) : null}
    </>
  );
}
