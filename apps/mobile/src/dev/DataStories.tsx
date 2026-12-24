import { Badge, Card, ListItem, MonthCalendar, ProgressBar, StatBars, Text, type CalendarLevel, type CalendarMark } from '@hitaru/ui';
import { Story } from './Story';

const bars = [
  { label: 'jul', value: 120 },
  { label: 'ago', value: 180 },
  { label: 'set', value: 150 },
  { label: 'out', value: 260 },
  { label: 'nov', value: 300 },
  { label: 'dez', value: 340 },
];

const marks: CalendarMark[] = ['circle', 'square', 'triangle', 'cross'];
const days = Array.from({ length: 14 }, (_, i) => {
  const level = (i % 4) as CalendarLevel;
  const value = ['', '18m', '42m', '1h 25'][level] ?? '';
  return { id: String(i), day: i + 1, value, level, marks: marks.slice(0, level), label: `Dia ${i + 1}`, today: i === 9 };
});
const ignore = () => undefined;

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
      <Card>
        <MonthCalendar weekdays={['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom']} offset={2} days={days} onSelect={ignore} />
      </Card>
    </Story>
  );
}
