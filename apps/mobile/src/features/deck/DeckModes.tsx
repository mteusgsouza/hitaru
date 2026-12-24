import type { CardTemplate, NewCardScope } from '@hitaru/core';
import { IconButton, ListItem, SegmentedControl, Text, ToggleRow } from '@hitaru/ui';
import { MODE_DESCRIPTIONS, MODE_LABELS } from '@/shared/labels';

interface ModePickerProps {
  offered: CardTemplate[];
  selected: CardTemplate[];
  onToggle: (mode: CardTemplate, on: boolean) => void;
}

/** Antes de adicionar: quais modos entram no deck. */
export function ModePicker({ offered, selected, onToggle }: ModePickerProps) {
  return (
    <>
      <Text variant="heading">Modos de estudo</Text>
      {offered.map((mode) => (
        <ToggleRow
          key={mode}
          title={MODE_LABELS[mode]}
          description={MODE_DESCRIPTIONS[mode]}
          checked={selected.includes(mode)}
          onChange={(on) => onToggle(mode, on)}
        />
      ))}
    </>
  );
}

interface SessionModeProps {
  offered: CardTemplate[];
  value: CardTemplate;
  onChange: (mode: CardTemplate) => void;
}

/** Deck já adicionado: o modo da sessão é escolhido antes de começar. */
export function SessionMode({ offered, value, onChange }: SessionModeProps) {
  return (
    <>
      <Text variant="heading">Modo da sessão</Text>
      <SegmentedControl options={offered.map((m) => ({ value: m, label: MODE_LABELS[m] }))} value={value} onChange={onChange} />
      <Text variant="caption" color="textMuted">
        {MODE_DESCRIPTIONS[value]}
      </Text>
    </>
  );
}

interface MoreModesProps {
  missing: CardTemplate[];
  onAdd: (mode: CardTemplate) => void;
}

/** Modos que o deck ainda não usa: cada um tem cards e progresso próprios. */
export function MoreModes({ missing, onAdd }: MoreModesProps) {
  if (missing.length === 0) return null;
  return (
    <>
      <Text variant="heading">Outros modos</Text>
      {missing.map((mode) => (
        <ListItem
          key={mode}
          title={MODE_LABELS[mode]}
          meta={MODE_DESCRIPTIONS[mode]}
          action={<IconButton icon="plus" label={`Adicionar modo ${MODE_LABELS[mode]}`} onPress={() => onAdd(mode)} />}
        />
      ))}
    </>
  );
}

interface NewLimitProps {
  perDay: number;
  value: NewCardScope;
  onChange: (scope: NewCardScope) => void;
}

/** Como contar o limite diário de cards novos quando o deck tem mais de um modo. */
export function NewCardLimit({ perDay, value, onChange }: NewLimitProps) {
  const options = [
    { value: 'mode', label: `${perDay} por modo` },
    { value: 'deck', label: `${perDay} no deck` },
  ] as const;
  return (
    <>
      <Text variant="heading">Cards novos por dia</Text>
      <SegmentedControl options={options} value={value} onChange={onChange} />
      <Text variant="caption" color="textMuted">
        {value === 'mode' ? 'Cada modo de estudo tem os seus.' : 'Os modos dividem o mesmo limite.'} A quantidade muda em
        Configurações.
      </Text>
    </>
  );
}
