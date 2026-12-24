import { previewFields, type FieldMapping, type NoteTypePreview } from '@hitaru/core';
import { Surface, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { ChipGroup } from '@/components/ChipGroup';
import { plural } from '@/shared/format';
import type { FieldRole } from './useAnkiImport';

const ROLES: { role: FieldRole; label: string }[] = [
  { role: 'expression', label: 'Japonês' },
  { role: 'reading', label: 'Leitura' },
  { role: 'meaning', label: 'Significado' },
];
const NONE = 'none';

interface FieldPickerProps {
  type: NoteTypePreview;
  mapping: FieldMapping;
  onChange: (role: FieldRole, field: number | null) => void;
}

/** Um tipo de nota: como o card fica e, se preciso, quais campos usar. */
export function FieldPicker({ type, mapping, onChange }: FieldPickerProps) {
  const styles = useStyles();
  const options = type.fields.map((label, i) => ({ value: String(i), label }));
  return (
    <Surface padding={14} style={styles.card}>
      <Text variant="caption" color="textMuted">
        {type.name} · {plural(type.noteCount, 'card', 'cards')}
      </Text>
      <Example type={type} mapping={mapping} />
      {type.adjustable
        ? ROLES.map(({ role, label }) => (
            <ChipGroup
              key={role}
              label={label}
              options={role === 'expression' ? options : [...options, { value: NONE, label: 'Nenhum' }]}
              value={String(mapping[role] ?? NONE)}
              onChange={(value) => onChange(role, value === NONE ? null : Number(value))}
            />
          ))
        : null}
    </Surface>
  );
}

function Example({ type, mapping }: Omit<FieldPickerProps, 'onChange'>) {
  const styles = useStyles();
  const { expression, reading, meaning } = previewFields(type, mapping);
  return (
    <View accessible accessibilityLabel="Exemplo de card" style={styles.example}>
      <Text variant="title" numberOfLines={3}>
        {expression}
      </Text>
      {reading ? <Text color="textMuted">{reading}</Text> : null}
      <Text numberOfLines={3}>{meaning || 'Sem significado'}</Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing(3) },
  example: { gap: t.spacing(1), padding: t.spacing(3), borderRadius: t.radii.md, backgroundColor: t.colors.surfaceMuted },
}));
