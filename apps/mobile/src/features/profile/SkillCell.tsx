import { SKILL_REFERENCE, type SkillEstimate } from '@hitaru/core';
import { ProgressBar, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { decimal, percent } from '@/shared/format';
import { SKILL_LABELS } from '@/shared/profileLabels';

const HOURS = new Set(['reading', 'listening']);

/** "12 de 100" ou "3,5 h de 20 h", rumo ao próximo nível. */
function detail({ area, value, next }: SkillEstimate): string {
  if (area === 'speaking' || value === null) return 'ainda não medimos';
  const unit = HOURS.has(area) ? ' h' : '';
  const shown = HOURS.has(area) ? decimal(value) : String(value);
  return next ? `${shown}${unit} de ${SKILL_REFERENCE[area][next]}${unit}` : `${shown}${unit}`;
}

export function SkillCell({ skill }: { skill: SkillEstimate }) {
  const styles = useStyles();
  const name = SKILL_LABELS[skill.area];
  return (
    <View style={styles.cell}>
      <View style={styles.top}>
        <Text variant="caption" color="onInverse">
          {name}
        </Text>
        <Text variant="caption" color="inverseMuted">
          {skill.level ?? '—'}
        </Text>
      </View>
      <ProgressBar value={skill.progress} label={`${name}: ${percent(skill.progress)}`} height={5} onInverse />
      <Text variant="caption" color="inverseMuted">
        {detail(skill)}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  cell: { flexBasis: '45%', flexGrow: 1, gap: t.spacing(1) },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
}));
