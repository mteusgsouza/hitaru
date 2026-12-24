import type { JlptReadiness } from '@hitaru/core';
import { Surface, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { SkillCell } from './SkillCell';

export function LevelCard({ readiness }: { readiness: JlptReadiness }) {
  const styles = useStyles();
  const { level, next, progress, skills } = readiness;
  return (
    <Surface tone="inverse" style={styles.card}>
      <View style={styles.top}>
        <View style={styles.heading}>
          <Text variant="caption" color="inverseMuted">
            Nível geral estimado
          </Text>
          <View style={styles.level}>
            <Text variant="title" color="onInverse">
              {level ?? 'Antes do N5'}
            </Text>
            {next ? <Text color="inverseMuted">{`${Math.floor(progress * 100)}% rumo ao ${next}`}</Text> : null}
          </View>
        </View>
        <Text variant="title" color="inverseAccent">
          力
        </Text>
      </View>
      <View style={styles.grid}>
        {skills.map((skill) => (
          <SkillCell key={skill.area} skill={skill} />
        ))}
      </View>
      <Text variant="caption" color="inverseMuted">
        Leitura e audição somam as horas do Diário. Quanto mais você entendeu, mais elas contam.
      </Text>
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing(3) },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  heading: { flex: 1 },
  level: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: t.spacing(2) },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: t.spacing(3.5), rowGap: t.spacing(2.5) },
}));
