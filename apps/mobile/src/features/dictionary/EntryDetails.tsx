import type { DictionaryEntry, DictionarySense } from '@hitaru/core';
import { Chip, IconButton, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { useVoice } from '@/features/listening/useVoice';
import { partsText } from './partLabels';
import { SaveWord } from './SaveWord';

interface EntryDetailsProps {
  entry: DictionaryEntry;
  onSearch: (word: string) => void;
}

/** A palavra aberta: exemplo, sentidos, palavras ligadas a ela e o que fazer com ela. */
export function EntryDetails({ entry, onSearch }: EntryDetailsProps) {
  const styles = useStyles();
  const { example, senses, forms, synonyms, antonyms, reading } = entry;
  const voice = useVoice(reading);
  return (
    <View style={styles.details}>
      {example ? (
        <View style={styles.example}>
          <Text variant="glyph" style={styles.sentence}>
            {example.text}
          </Text>
          <Text color="textMuted">{example.translation}</Text>
        </View>
      ) : null}
      {senses.length > 0 ? <Senses senses={senses} /> : null}
      {forms.length > 0 ? (
        <Text variant="caption" color="textMuted">
          Outras grafias: {forms.join('、')}
        </Text>
      ) : null}
      <Words title="Mesmo sentido" words={synonyms} onSearch={onSearch} />
      <Words title="Oposto" words={antonyms} onSearch={onSearch} />
      <View style={styles.actions}>
        {voice.available ? <IconButton icon="sound" label={`Ouvir ${entry.expression}`} onPress={() => void voice.play()} /> : null}
        <View style={styles.save}>
          <SaveWord entry={entry} />
        </View>
      </View>
    </View>
  );
}

function Senses({ senses }: { senses: DictionarySense[] }) {
  const styles = useStyles();
  return (
    <View style={styles.senses}>
      <Text variant="caption" weight="semibold" color="textMuted">
        Em inglês
      </Text>
      {senses.map(({ definitions, parts, notes }, i) => {
        const about = [partsText(parts), ...notes].filter(Boolean).join(' · ');
        return (
          <View key={i}>
            <Text>
              {i + 1}. {definitions.join(', ')}
            </Text>
            {about ? (
              <Text variant="caption" color="textMuted">
                {about}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function Words({ title, words, onSearch }: { title: string; words: string[]; onSearch: (word: string) => void }) {
  const styles = useStyles();
  if (words.length === 0) return null;
  return (
    <View style={styles.group}>
      <Text variant="caption" weight="semibold" color="textMuted">
        {title}
      </Text>
      <View style={styles.words}>
        {words.map((word) => <Chip key={word} label={word} accessibilityLabel={`Buscar ${word}`} onPress={() => onSearch(word)} />)}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  details: { gap: t.spacing(3), marginTop: t.spacing(3), paddingTop: t.spacing(3), borderTopWidth: 1, borderTopColor: t.colors.border },
  example: { gap: t.spacing(0.5) },
  sentence: { fontSize: 18, lineHeight: 28 },
  senses: { gap: t.spacing(1.5) },
  group: { gap: t.spacing(1.5) },
  words: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
  actions: { flexDirection: 'row', alignItems: 'flex-start', gap: t.spacing(2) },
  save: { flex: 1, gap: t.spacing(2) },
}));
