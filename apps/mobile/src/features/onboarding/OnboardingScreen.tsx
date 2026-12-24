import { Button, HitaruLogo, IconButton, ProgressBar, StepTransition, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { Screen } from '@/components/Screen';
import { GoalsStep } from './GoalsStep';
import { LevelStep } from './LevelStep';
import { useOnboarding, type OnboardingState } from './useOnboarding';

/** Nível e objetivos, uma vez, depois das telas de acesso. */
export function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const styles = useStyles();
  const form = useOnboarding(onDone);

  return (
    <Screen edges={['top', 'bottom']} footer={<AnswerActions form={form} />}>
      <View style={styles.header}>
        {form.back ? <IconButton icon="back" label="Voltar" onPress={form.back} /> : null}
        {form.back ? null : <HitaruLogo size={44} />}
        <View style={styles.progress}>
          <ProgressBar value={form.position / form.total} label={`Passo ${form.position} de ${form.total}`} />
        </View>
      </View>
      <StepTransition step={form.step} position={form.position} style={styles.step}>
        {form.step === 'level' ? <LevelStep value={form.level} onChange={form.setLevel} /> : null}
        {form.step === 'goals' ? (
          <GoalsStep choices={form.choices} onToggle={form.toggle} dailyMinutes={form.dailyMinutes}
            onMinutes={form.setDailyMinutes} />
        ) : null}
      </StepTransition>
    </Screen>
  );
}

function AnswerActions({ form }: { form: OnboardingState }) {
  const last = form.step === 'goals';
  return (
    <>
      {form.error ? <Text color="accent">{form.error}</Text> : null}
      <Button title={last ? 'Começar a estudar' : 'Continuar'} variant="accent" size="lg" loading={form.busy}
        onPress={last ? form.finish : form.next} />
      <Button title="Pular" variant="ghost" disabled={form.busy} onPress={form.skip} />
    </>
  );
}

const useStyles = makeStyles((t) => ({
  header: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3) },
  progress: { flex: 1 },
  step: { gap: t.spacing(4) },
}));
