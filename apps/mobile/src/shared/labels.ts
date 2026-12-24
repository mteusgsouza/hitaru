import type { CardTemplate, DeckCategory, ReportReason, Weekday } from '@hitaru/core';

export const MODE_LABELS: Record<CardTemplate, string> = {
  recognition: 'Reconhecer',
  recall: 'Lembrar',
  writing: 'Escrever',
  speaking: 'Falar',
  building: 'Montar',
  listening: 'Ouvir',
};

export const MODE_DESCRIPTIONS: Record<CardTemplate, string> = {
  recognition: 'Japonês → leitura e significado',
  recall: 'Significado → japonês',
  writing: 'Desenhar com ordem de traços',
  speaking: 'Dizer a resposta em japonês',
  building: 'Formar a frase com peças',
  listening: 'Entender só de ouvido',
};

export const CATEGORY_GLYPHS: Record<DeckCategory, string> = {
  kana: 'あ',
  kanji: '漢',
  vocabulary: '語',
  grammar: '文',
  other: '浸',
};

export const CATEGORY_LABELS: Record<DeckCategory, string> = {
  kana: 'Kana',
  kanji: 'Kanji',
  vocabulary: 'Vocabulário',
  grammar: 'Gramática',
  other: 'Outros',
};

/** Ordem de exibição da semana: segunda a domingo. */
export const WEEK_ORDER: Weekday[] = [1, 2, 3, 4, 5, 6, 0];
export const WEEKDAY_SHORT = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

export const REPORT_LABELS: Record<ReportReason, string> = {
  copyright: 'Copia uma obra',
  offensive: 'Conteúdo ofensivo',
  incorrect: 'Conteúdo errado',
  spam: 'Spam ou propaganda',
};
