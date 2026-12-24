import { useState } from 'react';
import { ChipGroup } from '@/components/ChipGroup';
import { formatMinutes } from '@/shared/immersionLabels';

const GOAL_OPTIONS = [30, 60, 120, 180, 300];

interface WeeklyGoalPickerProps {
  /** Minutos por semana. */
  value: number;
  onChange: (minutes: number) => void;
}

/** Meta semanal de imersão. A do onboarding (minutos por dia × 7) entra na lista, para a atual sempre aparecer. */
export function WeeklyGoalPicker({ value, onChange }: WeeklyGoalPickerProps) {
  const [initial] = useState(value);
  const minutes = [...new Set([...GOAL_OPTIONS, initial, value])].sort((a, b) => a - b);
  return (
    <ChipGroup label="Meta de imersão por semana" options={minutes.map((m) => ({ value: String(m), label: formatMinutes(m) }))}
      value={String(value)} onChange={(chosen) => onChange(Number(chosen))} />
  );
}
