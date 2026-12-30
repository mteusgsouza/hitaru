import { SegmentedControl, Text } from '@hitaru/ui';
import { LinkRow } from '@/components/LinkRow';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { EvolutionCard } from '@/features/profile/EvolutionCard';
import { GoalList } from '@/features/profile/GoalList';
import { LevelCard } from '@/features/profile/LevelCard';
import { ProfileHeader } from '@/features/profile/ProfileHeader';
import { useProfile } from '@/features/profile/useProfile';
import { openScreen } from '@/navigation/openScreen';
import { MODE_LABELS } from '@/shared/labels';

export default function ProfileScreen() {
  const { data, error, period, pickMode, pickPeriod } = useProfile();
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
      <LinkRow icon="chart" title="Relatórios" meta="Horas, calendário e notas" onPress={() => openScreen('/progress')} />
      <GoalList summary={summary} />
    </Screen>
  );
}
