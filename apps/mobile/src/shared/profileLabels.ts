import type { DeclaredLevel, GoalChoice, Interest, SkillArea } from '@hitaru/core';
import type { Tone } from '@hitaru/ui';

export const SKILL_LABELS: Record<SkillArea, string> = {
  vocabulary: 'Vocabulário',
  kanji: 'Kanji',
  grammar: 'Gramática',
  reading: 'Leitura',
  listening: 'Audição',
  speaking: 'Fala',
};

export const INTEREST_LABELS: Record<Interest, string> = {
  anime: 'Anime e mangá',
  travel: 'Viajar ao Japão',
  work: 'Usar no trabalho',
  talk: 'Conversar',
};

export const DECLARED_LEVELS: { value: DeclaredLevel; mark: string; title: string; description: string }[] = [
  { value: 'zero', mark: 'あ', title: 'Do zero', description: 'Ainda não leio hiragana' },
  { value: 'kana', mark: 'カ', title: 'Sei kana', description: 'Leio hiragana e katakana' },
  { value: 'n5', mark: 'N5', title: 'Básico', description: 'Frases simples, uns 100 kanji' },
  { value: 'n4', mark: 'N4', title: 'Pré-intermediário', description: 'Conversas do dia a dia' },
  { value: 'n3plus', mark: 'N3+', title: 'Intermediário ou mais', description: 'Já leio e ouço com ajuda' },
];

export const GOAL_CHOICES: { value: GoalChoice; glyph: string; label: string; tone: Tone }[] = [
  { value: 'jlpt', glyph: '試', label: 'Passar no JLPT', tone: 'accent' },
  { value: 'anime', glyph: '漫', label: INTEREST_LABELS.anime, tone: 'primary' },
  { value: 'travel', glyph: '旅', label: INTEREST_LABELS.travel, tone: 'success' },
  { value: 'work', glyph: '仕', label: INTEREST_LABELS.work, tone: 'neutral' },
  { value: 'write', glyph: '書', label: 'Escrever kanji', tone: 'success' },
  { value: 'talk', glyph: '話', label: INTEREST_LABELS.talk, tone: 'primary' },
];

export const DAILY_MINUTES = [10, 20, 30, 45];
