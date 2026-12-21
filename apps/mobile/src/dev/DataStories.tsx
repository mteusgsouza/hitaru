import { Badge, Card, ListItem, ProgressBar, StatBars, Text } from '@hitaru/ui';
import { Story } from './Story';

const bars = [
  { label: 'jul', value: 120 },
  { label: 'ago', value: 180 },
  { label: 'set', value: 150 },
  { label: 'out', value: 260 },
  { label: 'nov', value: 300 },
  { label: 'dez', value: 340 },
];

export function DataStories() {
  return (
    <Story title="Cartões e dados">
      <ListItem glyph="漢" title="Kanji JLPT N5" meta="80 kanji · 62% dominado" trailing={<Badge label="24" />} />
      <Card tone="inverse">
        <Text color="inverseMuted">Estudo de hoje</Text>
        <Text variant="display" color="onInverse">63 cards</Text>
        <ProgressBar value={0.22} label="Estudo de hoje" onInverse />
      </Card>
      <Card>
        <StatBars data={bars} label="Cards dominados" />
        <ProgressBar value={0.83} label="Imersão da semana" tone="link" />
      </Card>
    </Story>
  );
}
