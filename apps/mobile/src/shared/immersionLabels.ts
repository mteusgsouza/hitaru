import type { Comprehension, ImmersionEntry, ImmersionKind, LearnerLevel } from '@hitaru/core';
import type { Tone } from '@hitaru/ui';
import { WEEKDAY_SHORT } from './labels';

export const KINDS: ImmersionKind[] = ['anime', 'series', 'video', 'live', 'manga', 'audio', 'book'];

export const KIND_LABELS: Record<ImmersionKind, string> = {
  anime: 'Anime',
  series: 'Série',
  video: 'Vídeo',
  live: 'Live',
  manga: 'Mangá',
  audio: 'Áudio',
  book: 'Livro',
};

export const KIND_GLYPHS: Record<ImmersionKind, { glyph: string; tone: Tone }> = {
  anime: { glyph: 'ア', tone: 'accent' },
  series: { glyph: 'ド', tone: 'primary' },
  video: { glyph: '動', tone: 'primary' },
  live: { glyph: '生', tone: 'accent' },
  manga: { glyph: '漫', tone: 'success' },
  audio: { glyph: '耳', tone: 'neutral' },
  book: { glyph: '本', tone: 'neutral' },
};

export const COMPREHENSION_OPTIONS: { value: Comprehension; label: string }[] = [
  { value: 'most', label: 'Quase tudo' },
  { value: 'some', label: 'Uma parte' },
  { value: 'little', label: 'Pouco' },
];

/** O nível dos desafios, com outro nome para não se confundir com o do JLPT nem com o do onboarding. */
export const DIFFICULTY_OPTIONS: { value: LearnerLevel; label: string }[] = [
  { value: 'beginner', label: 'Fácil' },
  { value: 'intermediate', label: 'Média' },
  { value: 'advanced', label: 'Difícil' },
];

/** "34 min", "1h", "4h 10". */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest === 0 ? `${minutes / 60}h` : `${Math.floor(minutes / 60)}h ${String(rest).padStart(2, '0')}`;
}

/** "hoje", "ontem", o dia da semana ou dd/mm. */
export function relativeDay(date: Date, now: Date): string {
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(now) - midnight(date)) / 86_400_000);
  if (days === 0) return 'hoje';
  if (days === 1) return 'ontem';
  if (days > 1 && days < 7) return (WEEKDAY_SHORT[date.getDay()] ?? '').toLowerCase();
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** "Anime · ep. 3 · 24 min · hoje", "Live · com chat · 1h · ontem". */
export function entryMeta(entry: ImmersionEntry, now: Date): string {
  const unit = entry.kind === 'manga' || entry.kind === 'book' ? 'cap.' : 'ep.';
  const parts = [
    KIND_LABELS[entry.kind],
    entry.episode === null ? null : `${unit} ${entry.episode}`,
    entry.joinedChat ? 'com chat' : null,
    formatMinutes(entry.minutes),
    relativeDay(entry.consumedAt, now),
  ];
  return parts.filter(Boolean).join(' · ');
}
