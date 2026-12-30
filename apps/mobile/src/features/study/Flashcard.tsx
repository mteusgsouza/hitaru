import type { StudyItem } from '@hitaru/core';
import { Reveal, Surface, Text, makeStyles } from '@hitaru/ui';
import { Pressable, View } from 'react-native';

interface FlashcardProps {
  item: StudyItem;
  revealed: boolean;
  onReveal: () => void;
}

/** Lembrar parte do significado. Sem ele, o card mostra o japonês, como em Reconhecer, em vez de aparecer em branco. */
const startsFromMeaning = ({ card, note }: StudyItem) => card.template === 'recall' && note.fields.meaning.trim() !== '';

/** Frente depende do modo: japonês (reconhecer) ou significado (lembrar). */
export function Flashcard({ item, revealed, onReveal }: FlashcardProps) {
  const styles = useStyles();
  const recall = startsFromMeaning(item);
  const { expression, meaning } = item.note.fields;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Virar card" onPress={onReveal} style={styles.flex}>
      <Surface padding={24} style={styles.card}>
        {recall ? (
          <Text variant="title" style={styles.center}>
            {meaning}
          </Text>
        ) : (
          <Expression text={expression} />
        )}
        {revealed ? <Answer item={item} /> : <Text color="textMuted">Toque para ver a resposta</Text>}
      </Surface>
    </Pressable>
  );
}

/** Um ou poucos caracteres ficam grandes; palavras e padrões longos encolhem para caber. */
export function Expression({ text }: { text: string }) {
  const styles = useStyles();
  const { length } = [...text];
  return (
    <Text variant="kanji" style={[styles.center, length > 4 && styles.long, length > 8 && styles.longer]}>
      {text}
    </Text>
  );
}

export function Answer({ item }: { item: StudyItem }) {
  const styles = useStyles();
  const recall = startsFromMeaning(item);
  const hidden = recall || !['recognition', 'recall'].includes(item.card.template);
  const { expression, reading, meaning, extra } = item.note.fields;

  return (
    <Reveal style={styles.answer}>
      {hidden ? <Expression text={expression} /> : null}
      <Text variant="glyph" color="textMuted" style={styles.center}>
        {reading}
      </Text>
      {recall ? null : <Meaning text={meaning} />}
      {extra.example ? (
        <View style={styles.example}>
          <Text variant="glyph" style={styles.center}>
            {extra.example}
          </Text>
          <Text color="textMuted" style={styles.center}>
            {extra.translation}
          </Text>
        </View>
      ) : null}
    </Reveal>
  );
}

function Meaning({ text }: { text: string }) {
  const styles = useStyles();
  if (text.trim()) {
    return (
      <Text variant="title" style={styles.center}>
        {text}
      </Text>
    );
  }
  return (
    <Text color="textMuted" style={styles.center}>
      Sem significado. Para escrever um, abra o deck e toque em Ver e editar cards.
    </Text>
  );
}

const useStyles = makeStyles((t) => ({
  flex: { flexGrow: 1 },
  card: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: t.spacing(4), borderRadius: t.radii.xl },
  center: { textAlign: 'center' },
  long: { fontSize: 34, lineHeight: 48 },
  longer: { fontSize: 28, lineHeight: 42 },
  answer: { alignSelf: 'stretch', alignItems: 'center', gap: t.spacing(3) },
  example: { alignSelf: 'stretch', gap: t.spacing(1), paddingTop: t.spacing(3), borderTopWidth: 1, borderTopColor: t.colors.border },
}));
