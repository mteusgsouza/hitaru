import type { JlptSection, QuestionKind } from '@hitaru/core';

export const SECTION_LABELS: Record<JlptSection, { jp: string; pt: string }> = {
  language: { jp: '語彙・漢字', pt: 'Vocabulário e kanji' },
  grammar: { jp: '文法', pt: 'Gramática' },
  reading: { jp: '読解', pt: 'Leitura' },
  listening: { jp: '聴解', pt: 'Audição' },
};

export const QUESTION_LABELS: Record<QuestionKind, string> = {
  'reading-of': 'Como se lê?',
  'meaning-of': 'O que significa?',
  'synonym-of': 'Qual palavra tem o mesmo sentido?',
  'fill-blank': 'O que completa a frase?',
  'translation-of': 'Qual é o sentido da frase?',
  'heard-meaning': 'O que foi dito?',
};
