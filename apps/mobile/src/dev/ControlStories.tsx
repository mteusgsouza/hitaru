import { Badge, Button, Chip, IconButton, KanjiTile, SegmentedControl, TabBar, type TabItem } from '@hitaru/ui';
import { useState } from 'react';
import { Story } from './Story';

const periods = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mês' },
  { value: 'year', label: 'Ano' },
] as const;

const tabs: TabItem[] = [
  { key: 'today', label: 'Hoje', icon: 'home' },
  { key: 'explore', label: 'Explorar', icon: 'search' },
  { key: 'diary', label: 'Diário', icon: 'diary' },
  { key: 'decks', label: 'Meus decks', icon: 'decks' },
  { key: 'profile', label: 'Perfil', icon: 'profile' },
];

export function ControlStories() {
  const [period, setPeriod] = useState<(typeof periods)[number]['value']>('month');
  const [tab, setTab] = useState('today');

  return (
    <>
      <Story title="Botões e filtros" row>
        <Button title="Estudar agora" variant="accent" fullWidth={false} />
        <IconButton icon="settings" label="Configurações" />
        <Chip label="Kanji" selected />
        <Chip label="Kana" />
      </Story>
      <Story title="Selos e ladrilhos" row>
        <Badge label="24" />
        <Badge label="Oficial" tone="primary" />
        <Badge label="Feito" tone="success" />
        <KanjiTile glyph="漢" />
        <KanjiTile glyph="浸" tone="primary" />
        <KanjiTile glyph="試" tone="accent" />
      </Story>
      <Story title="Segmentos e abas">
        <SegmentedControl options={periods} value={period} onChange={setPeriod} />
        <TabBar items={tabs} activeKey={tab} onSelect={setTab} />
      </Story>
    </>
  );
}
