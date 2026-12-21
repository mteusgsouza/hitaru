import type { RecentEntry } from '@hitaru/core';
import { Card, KanjiTile, Text, makeStyles } from '@hitaru/ui';
import { router } from 'expo-router';
import { View } from 'react-native';
import { plural } from '@/shared/format';
import { entryMeta, KIND_GLYPHS } from '@/shared/immersionLabels';

export const openEntry = (id: string) => router.push({ pathname: '/entry/[id]', params: { id } });

export function EntryRow({ item, now }: { item: RecentEntry; now: Date }) {
  const styles = useStyles();
  const { entry, phraseCount } = item;
  return (
    <Card onPress={() => openEntry(entry.id)} padding={10} style={styles.row}>
      <KanjiTile {...KIND_GLYPHS[entry.kind]} />
      <View style={styles.body}>
        <Text weight="semibold">{entry.title}</Text>
        <Text variant="caption" color="textMuted">
          {entryMeta(entry, now)}
        </Text>
      </View>
      {phraseCount > 0 ? (
        <Text variant="caption" weight="semibold" color="link">
          {plural(phraseCount, 'frase', 'frases')}
        </Text>
      ) : null}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3), minHeight: 60 },
  body: { flex: 1, gap: t.spacing(0.5) },
}));
