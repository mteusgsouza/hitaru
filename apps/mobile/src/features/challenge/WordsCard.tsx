import type { ChallengeView } from '@hitaru/core';
import { Badge, Surface, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';

/** As palavras do diário a aproveitar nas frases. */
export function WordsCard({ view }: { view: ChallengeView }) {
  const styles = useStyles();
  const used = new Set(view.items.flatMap((i) => i.used));
  return (
    <Surface tone="inverse" style={styles.card}>
      <Text variant="caption" color="inverseMuted">
        {view.words.length === 0
          ? 'Capture palavras no diário para usá-las aqui.'
          : `Use pelo menos ${view.targets.words} palavras do seu diário em cada desafio de frases:`}
      </Text>
      <View style={styles.words}>
        {view.words.map((word) => (
          <Badge key={word} label={used.has(word) ? `${word} ✓` : word} tone={used.has(word) ? 'success' : 'neutral'} />
        ))}
      </View>
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing(2.5) },
  words: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(1.5) },
}));
