import type { StudySettings } from '@hitaru/core';
import { Text } from '@hitaru/ui';
import { ChipGroup } from '@/components/ChipGroup';
import { Section } from '@/components/Section';

const NEW_PER_DAY_OPTIONS = [5, 10, 15, 20, 30, 50];

interface StudySectionProps {
  settings: StudySettings;
  onChange: (patch: Partial<StudySettings>) => void;
}

/** Preferências que valem para todos os decks, inclusive os que ainda vão entrar. */
export function StudySection({ settings: { newPerDay }, onChange }: StudySectionProps) {
  const amounts = [...new Set([...NEW_PER_DAY_OPTIONS, newPerDay])].sort((a, b) => a - b);
  return (
    <Section title="Estudo">
      <ChipGroup label="Cards novos por dia" options={amounts.map((n) => ({ value: String(n), label: `${n} cards` }))}
        value={String(newPerDay)} onChange={(chosen) => onChange({ newPerDay: Number(chosen) })} />
      <Text variant="caption" color="textMuted">
        Vale para cada modo de cada deck, a não ser que você mude no deck. Revisões ficam fora do limite.
      </Text>
    </Section>
  );
}
