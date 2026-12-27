import type { DictionaryEntry } from '@hitaru/core';
import { Badge, Expandable, Surface, Text, dimOnPress, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { EntryDetails } from './EntryDetails';

interface EntryCardProps {
  entry: DictionaryEntry;
  /** Vale até a pessoa abrir ou fechar. */
  openByDefault: boolean;
  onSearch: (word: string) => void;
}

export function EntryCard({ entry, openByDefault, onSearch }: EntryCardProps) {
  const styles = useStyles();
  const [chosen, setChosen] = useState<boolean | null>(null);
  const open = chosen ?? openByDefault;
  const { expression, reading, meaning, senses, level, common } = entry;
  const gloss = meaning || (senses[0]?.definitions.join(', ') ?? '');
  return (
    <Surface padding={14}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${expression}, ${gloss}`} accessibilityState={{ expanded: open }}
        aria-expanded={open} onPress={() => setChosen(!open)} style={dimOnPress(styles.main)}>
        <View style={styles.head}>
          <Text variant="glyph">{expression}</Text>
          {reading === expression ? null : <Text color="textMuted">{reading}</Text>}
          <View style={styles.badges}>
            {level ? <Badge label={level} tone="primary" /> : null}
            {common ? <Badge label="Comum" tone="neutral" /> : null}
          </View>
        </View>
        <Text color={meaning ? 'text' : 'textMuted'}>{gloss}</Text>
      </Pressable>
      <Expandable open={open}>
        <EntryDetails entry={entry} onSearch={onSearch} />
      </Expandable>
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  main: { gap: t.spacing(1), minHeight: t.hitSlop, justifyContent: 'center' },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: t.spacing(2) },
  badges: { flexDirection: 'row', gap: t.spacing(1.5), marginLeft: 'auto' },
}));
