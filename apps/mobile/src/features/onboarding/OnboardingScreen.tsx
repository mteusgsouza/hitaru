import { Button, HitaruLogo, IconButton, ProgressBar, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { Screen } from '@/components/Screen';
import { GoalsStep } from './GoalsStep';
import { LevelStep } from './LevelStep';
import { useOnboarding } from './useOnboarding';

/** Nível e objetivos, sem conta: tudo fica no aparelho (a conta chega com o sync). */
export function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const styles = useStyles();
  const form = useOnboarding(onDone);
  const first = form.step === 1;

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <>
          {form.error ? <Text color="accent">{form.error}</Text> : null}
          <Button title={first ? 'Continuar' : 'Começar a estudar'} variant="accent" size="lg"
            loading={form.busy} onPress={first ? form.next : form.finish} />
          <Button title="Pular" variant="ghost" disabled={form.busy} onPress={form.skip} />
        </>
      }
    >
      <View style={styles.header}>
        {first ? <HitaruLogo size={44} /> : <IconButton icon="back" label="Voltar" onPress={form.back} />}
        <View style={styles.progress}>
          <ProgressBar value={form.step / 2} label={`Passo ${form.step} de 2`} />
        </View>
      </View>
      {first ? (
        <LevelStep value={form.level} onChange={form.setLevel} />
      ) : (
        <GoalsStep choices={form.choices} onToggle={form.toggle} dailyMinutes={form.dailyMinutes}
          onMinutes={form.setDailyMinutes} />
      )}
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  header: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3) },
  progress: { flex: 1 },
}));
