import type { DeckDetail } from '@hitaru/core';
import { KanjiTile, ProgressBar, Surface, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { isCommunityDeck } from '@/di/currentUser';
import { percent, plural } from '@/shared/format';
import { CATEGORY_GLYPHS, CATEGORY_LABELS, MASTERED_HINT } from '@/shared/labels';

/** "Minha versão" é só para cópias de outro deck. */
const ORIGIN_LABELS = { official: 'OFICIAL', original: 'MEU DECK', imported: 'DO ANKI', fork: 'MINHA VERSÃO' };

export function DeckTitle({ detail }: { detail: DeckDetail }) {
  const styles = useStyles();
  const { deck, noteCount, authorName } = detail;
  const origin = isCommunityDeck(deck) ? 'COMUNIDADE' : ORIGIN_LABELS[deck.origin.kind];
  const facts = [plural(noteCount, 'card', 'cards'), authorName && `por ${authorName}`, deck.description];
  return (
    <View style={styles.title}>
      <KanjiTile glyph={CATEGORY_GLYPHS[deck.category]} size={84} />
      <View style={styles.body}>
        <Text variant="caption" weight="bold" color="link">
          {origin} · {CATEGORY_LABELS[deck.category].toUpperCase()}
        </Text>
        <Text variant="title" accessibilityRole="header">
          {deck.title}
        </Text>
        <Text variant="caption" color="textMuted">
          {facts.filter(Boolean).join(' · ')}
        </Text>
      </View>
    </View>
  );
}

export function DeckStats({ detail }: { detail: DeckDetail }) {
  const styles = useStyles();
  const { deck, noteCount, newPerDay, overview, preview } = detail;
  // Com o limite dividido pelo deck, cada modo é um card a mais na mesma cota.
  const cardsPerQuota = deck.limits.newScope === 'deck' ? noteCount * detail.templates.length : noteCount;
  const days = Math.ceil(cardsPerQuota / newPerDay);
  return (
    <>
      <View style={styles.row}>
        <Stat value={String(noteCount)} label="cards" />
        <Stat value={`${newPerDay}/dia`} label="novos" />
        <Stat value={`~${plural(days, 'dia', 'dias')}`} label="para ver tudo" />
      </View>
      {overview ? (
        <Surface padding={14} style={styles.progress}>
          <Text variant="label">
            {percent(overview.studied)} estudado · {percent(overview.mastered)} dominado
          </Text>
          <ProgressBar label="Cards estudados" value={overview.studied} />
          <Text variant="caption" color="textMuted">
            {MASTERED_HINT}
          </Text>
        </Surface>
      ) : null}
      {preview.length > 0 ? <Text variant="heading">Prévia</Text> : null}
      <View style={[styles.row, styles.preview]}>
        {preview.map((expression, i) => (
          <Surface key={i} padding={8} style={styles.tile}>
            <Text variant="glyph">
              {expression}
            </Text>
          </Surface>
        ))}
      </View>
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const styles = useStyles();
  return (
    <Surface padding={12} style={styles.stat}>
      <Text variant="heading">{value}</Text>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  title: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(4) },
  body: { flex: 1, gap: t.spacing(1) },
  row: { flexDirection: 'row', gap: t.spacing(2) },
  stat: { flex: 1, gap: t.spacing(0.5) },
  progress: { gap: t.spacing(2) },
  preview: { flexWrap: 'wrap' },
  tile: { flexGrow: 1, minWidth: 56, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
}));
