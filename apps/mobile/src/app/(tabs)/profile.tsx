import { Button, SegmentedControl, Text, useTheme, useThemePreference } from '@hitaru/ui';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { useServices } from '@/di/ServicesProvider';
import { EvolutionCard } from '@/features/profile/EvolutionCard';
import { GoalList } from '@/features/profile/GoalList';
import { LevelCard } from '@/features/profile/LevelCard';
import { ProfileHeader } from '@/features/profile/ProfileHeader';
import { ReportsLink } from '@/features/profile/ReportsLink';
import { useProfile } from '@/features/profile/useProfile';
import { MODE_LABELS } from '@/shared/labels';

export default function ProfileScreen() {
  const { data, error, period, pickMode, pickPeriod } = useProfile();
  const [, setPreference] = useThemePreference();
  const { hasAccounts } = useServices();
  const next = useTheme().dark ? 'light' : 'dark';
  if (!data) {
    return (
      <Screen>
        <ScreenStatus error={error} />
      </Screen>
    );
  }
  const { summary, evolution } = data;

  return (
    <Screen>
      <ProfileHeader since={summary.since} streak={summary.streak} />
      {summary.templates.length > 1 ? (
        <SegmentedControl options={summary.templates.map((t) => ({ value: t, label: MODE_LABELS[t] }))}
          value={summary.template} onChange={pickMode} />
      ) : null}
      {summary.templates.length > 0 ? (
        <Text variant="caption" color="textMuted">
          Cards do modo {MODE_LABELS[summary.template]}
        </Text>
      ) : null}
      {error ? <Text color="accent">{error}</Text> : null}
      <LevelCard readiness={summary.readiness} />
      <EvolutionCard evolution={evolution} period={period} onPeriod={pickPeriod} />
      <ReportsLink />
      <GoalList summary={summary} />
      {hasAccounts ? <Button title="Conta e sincronização" variant="secondary" onPress={() => router.push('/account')} /> : null}
      <Button title={`Usar tema ${next === 'dark' ? 'escuro' : 'claro'}`} variant="secondary"
        onPress={() => setPreference(next)} />
      <Button title="Créditos" variant="ghost" onPress={() => router.push('/credits')} />
      {__DEV__ ? <Button title="Ver componentes" variant="ghost" onPress={() => router.push('/_dev')} /> : null}
    </Screen>
  );
}
