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
        <View>
          <Text variant="caption" color="inverseMuted">
            Nível geral estimado
          </Text>
          <Text variant="title" color="onInverse">
            {level ?? 'Antes do N5'}
            {next ? <Text color="inverseMuted">{`  · ${Math.floor(progress * 100)}% rumo ao ${next}`}</Text> : null}
          </Text>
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
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing(3) },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: t.spacing(3.5), rowGap: t.spacing(2.5) },
}));
