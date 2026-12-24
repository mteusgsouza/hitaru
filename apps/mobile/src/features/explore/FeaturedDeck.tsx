import type { CatalogResult } from '@hitaru/core';
import { Surface, Text, dimOnPress, makeStyles } from '@hitaru/ui';
import { Pressable, View } from 'react-native';
import { openDeck } from '@/components/DeckRow';
import { plural } from '@/shared/format';

/** "Comece por aqui": o deck de kana para quem está chegando. */
export function FeaturedDeck({ result }: { result: CatalogResult }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={() => openDeck(result.id)} style={dimOnPress()}>
      <Surface padding={18} style={styles.card}>
        <View style={styles.body}>
          <Text variant="caption" weight="bold" color="onLink">
            COMECE POR AQUI
          </Text>
          <Text variant="heading" color="onLink">
            {result.title}
          </Text>
          <Text variant="caption" color="onLink">
            {plural(result.cardCount, 'item', 'itens')} · {result.description}
          </Text>
        </View>
        <Text variant="glyph" color="onLink" style={styles.glyph}>
          あア
        </Text>
      </Surface>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  card: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3.5), backgroundColor: t.colors.link, borderColor: t.colors.link },
  body: { flex: 1, gap: t.spacing(1.5) },
  glyph: { fontSize: 36, lineHeight: 48 },
}));
