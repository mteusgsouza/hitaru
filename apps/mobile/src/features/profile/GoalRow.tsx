import { Card, KanjiTile, ProgressBar, Text, makeStyles, type Tone } from '@hitaru/ui';
import { View } from 'react-native';

export interface GoalRowProps {
  glyph: string;
  tone: Tone;
  title: string;
  meta?: string;
  /** 0 a 1; sem ele, o objetivo não se mede. */
  progress?: number | null;
  onPress: () => void;
}

const BAR_TONES = { accent: 'accent', primary: 'link', success: 'success', neutral: 'accent' } as const;

export function GoalRow({ glyph, tone, title, meta, progress, onPress }: GoalRowProps) {
  const styles = useStyles();
  return (
    <Card onPress={onPress} accessibilityLabel={[title, meta].filter(Boolean).join(', ')} style={styles.card}>
      <KanjiTile glyph={glyph} size={36} tone={tone} />
      <View style={styles.body}>
        <View style={styles.top}>
          <Text variant="label" style={styles.title}>
            {title}
          </Text>
          {meta ? (
            <Text variant="caption" color="textMuted">
              {meta}
            </Text>
          ) : null}
        </View>
        {progress === null || progress === undefined ? null : (
          <ProgressBar value={progress} label={`Progresso: ${title}`} tone={BAR_TONES[tone]} height={5} />
        )}
      </View>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3) },
  body: { flex: 1, gap: t.spacing(1.5) },
  top: { flexDirection: 'row', justifyContent: 'space-between', gap: t.spacing(2) },
  title: { flexShrink: 1 },
}));
