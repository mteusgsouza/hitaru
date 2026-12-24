import { Button, Text } from '@hitaru/ui';
import { BackHeader, goBack } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { GoalsForm } from '@/features/goals/GoalsForm';
import { useGoalsEditor } from '@/features/goals/useGoalsEditor';

export default function GoalsScreen() {
  const { draft, change, toggleInterest, save, examError, now, error, busy } = useGoalsEditor(goBack);
  return (
    <Screen
      edges={['top', 'bottom']}
      footer={draft ? <Button title="Salvar objetivos" variant="accent" size="lg" loading={busy} onPress={save} /> : null}
    >
      <BackHeader />
      <Text variant="title" accessibilityRole="header">
        Objetivos
      </Text>
      {draft ? (
        <>
          {error ? <Text color="accent">{error}</Text> : null}
          <GoalsForm draft={draft} onChange={change} onToggleInterest={toggleInterest} examError={examError} now={now} />
        </>
      ) : (
        <ScreenStatus error={error} />
      )}
    </Screen>
  );
}
