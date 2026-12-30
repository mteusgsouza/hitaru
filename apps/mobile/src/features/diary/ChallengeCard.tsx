import type { ChallengeView } from '@hitaru/core';
import { Card, Icon, KanjiTile, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { challengeTitle, weekProgress } from '@/features/challenge/prompts';
import { openScreen } from '@/navigation/openScreen';

/** Atalho para os desafios (extra, à parte da meta); também é por onde se religa. */
export function ChallengeCard({ view }: { view: ChallengeView }) {
  const styles = useStyles();
  const next = view.items.find((i) => !i.completed) ?? view.items[0];
  return (
    <Card onPress={() => openScreen('/challenge')} padding={12} style={styles.card}>
      <KanjiTile glyph="書" tone={next ? 'accent' : 'neutral'} />
      <View style={styles.body}>
        <Text variant="caption" weight="semibold" color={next ? 'onAccentSoft' : 'textMuted'}>
          Extra · {next ? `desafios da semana · ${weekProgress(view)}` : 'desafios desligados'}
        </Text>
        <Text weight="semibold">{next ? challengeTitle(view, next.challenge) : 'Toque para ligar'}</Text>
      </View>
      <Icon name="arrowRight" size={18} color="textMuted" />
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3) },
  body: { flex: 1, gap: t.spacing(0.5) },
}));
