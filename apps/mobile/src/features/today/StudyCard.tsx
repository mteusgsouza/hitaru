import type { ModeSummary } from '@hitaru/core';
import { Button, ProgressBar, Surface, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { openScreen } from '@/navigation/openScreen';
import { plural } from '@/shared/format';
import { MODE_LABELS } from '@/shared/labels';

/** Destaque "Estudo de hoje" de um modo. */
export function StudyCard({ mode }: { mode: ModeSummary }) {
  const styles = useStyles();
  const remaining = mode.reviews + mode.newCards;
  const total = mode.done + remaining;
  const detail = `${plural(mode.reviews, 'revisão', 'revisões')} · ${plural(mode.newCards, 'novo', 'novos')} · ~${mode.estimatedMinutes} min`;

  return (
    <Surface tone="inverse" padding={20} style={styles.card}>
      <View style={styles.top}>
        <View style={styles.body}>
          <Text variant="caption" color="inverseMuted">
            Estudo de hoje · {MODE_LABELS[mode.template]}
          </Text>
          <Text variant="display" color="onInverse">
            {plural(remaining, 'card', 'cards')}
          </Text>
          <Text variant="caption" color="inverseMuted">
            {remaining > 0 ? detail : `Tudo em dia! ${plural(mode.done, 'card respondido', 'cards respondidos')} hoje.`}
          </Text>
        </View>
        <Text variant="glyph" color="inverseAccent" style={styles.glyph}>
          学
        </Text>
      </View>
      <ProgressBar label="Progresso de hoje" value={total === 0 ? 0 : mode.done / total} onInverse />
      {remaining > 0 ? (
        <Button
          title="Estudar agora"
          size="compact"
          variant="secondary"
          trailingIcon="arrowRight"
          onPress={() => openScreen({ pathname: '/study', params: { mode: mode.template } })}
        />
      ) : null}
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing(4) },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  body: { flex: 1, gap: t.spacing(1) },
  glyph: { fontSize: 44, lineHeight: 56 },
}));
