import { CHALLENGES_PER_LEVEL, MAX_WEEKLY_CHALLENGES, type ImmersionSettings } from '@hitaru/core';
import { ToggleRow } from '@hitaru/ui';
import { ChipGroup } from '@/components/ChipGroup';
import { DIFFICULTY_OPTIONS } from '@/shared/immersionLabels';

const DEFAULT_COUNT = 'level';

interface ChallengeSettingsProps {
  settings: ImmersionSettings;
  onChange: (patch: Partial<ImmersionSettings>) => void;
}

/** Liga/desliga, dificuldade e quantidade semanal. */
export function ChallengeSettings({ settings, onChange }: ChallengeSettingsProps) {
  const { challengesEnabled, challengeCount, level } = settings;
  const counts = [
    { value: DEFAULT_COUNT, label: `Automático (${CHALLENGES_PER_LEVEL[level]})` },
    ...Array.from({ length: MAX_WEEKLY_CHALLENGES }, (_, i) => ({ value: String(i + 1), label: String(i + 1) })),
  ];
  return (
    <>
      <ToggleRow title="Desafios da semana" description="Um extra, separado da sua meta de minutos"
        checked={challengesEnabled} onChange={(on) => onChange({ challengesEnabled: on })} />
      {challengesEnabled ? (
        <>
          <ChipGroup label="Dificuldade" options={DIFFICULTY_OPTIONS} value={level}
            onChange={(value) => onChange({ level: value })} />
          <ChipGroup label="Desafios por semana" options={counts}
            value={challengeCount === null ? DEFAULT_COUNT : String(challengeCount)}
            onChange={(value) => onChange({ challengeCount: value === DEFAULT_COUNT ? null : Number(value) })} />
        </>
      ) : null}
    </>
  );
}
