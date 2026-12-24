import { Button, HitaruLogo, IconButton, ProgressBar, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { Screen } from '@/components/Screen';
import { AccountFormActions } from '@/features/account/AccountForm';
import { useAccountForm } from '@/features/account/useAccountForm';
import { AccountStep } from './AccountStep';
import { GoalsStep } from './GoalsStep';
import { LevelStep } from './LevelStep';
import { useOnboarding, type OnboardingState } from './useOnboarding';

/** Conta (opcional, se houver servidor), nível e objetivos. */
export function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const styles = useStyles();
  const form = useOnboarding(onDone);
  const account = useAccountForm(form.signedIn);

  const footer =
    form.step === 'account' ? (
      <>
        <AccountFormActions form={account} />
        <Button title="Usar sem conta" variant="ghost" disabled={account.busy} onPress={form.next} />
      </>
    ) : (
      <AnswerActions form={form} />
    );

  return (
    <Screen edges={['top', 'bottom']} footer={footer}>
      <View style={styles.header}>
        {form.back ? <IconButton icon="back" label="Voltar" onPress={form.back} /> : null}
        {form.step === 'level' && !form.back ? <HitaruLogo size={44} /> : null}
        <View style={styles.progress}>
          <ProgressBar value={form.position / form.total} label={`Passo ${form.position} de ${form.total}`} />
        </View>
      </View>
      {form.step === 'account' ? <AccountStep form={account} /> : null}
      {form.step === 'level' ? <LevelStep value={form.level} onChange={form.setLevel} /> : null}
      {form.step === 'goals' ? (
        <GoalsStep choices={form.choices} onToggle={form.toggle} dailyMinutes={form.dailyMinutes}
          onMinutes={form.setDailyMinutes} />
      ) : null}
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
}));
