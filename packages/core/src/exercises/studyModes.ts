import { CARD_TEMPLATES, type CardTemplate } from '../cards/Card';
import type { Note } from '../cards/Note';
import { sentenceOf } from './buildSentence';
import type { HandwritingLibrary } from './HandwritingLibrary';

/** Escrever à mão é exercício de palavra, não de frase inteira. */
const MAX_WRITING_CHARS = 4;

/** "〜てもいい" é um padrão, não algo que se diga ou escreva sozinho. */
const isPattern = (text: string) => /^[〜～]/.test(text);

/** A nota tem o conteúdo que o modo precisa? */
export function supportsMode({ fields }: Note, template: CardTemplate, handwriting: HandwritingLibrary): boolean {
  const { expression, reading } = fields;
  switch (template) {
    case 'recognition':
    case 'recall':
      return true;
    case 'writing':
      return !isPattern(expression) && [...expression].length <= MAX_WRITING_CHARS && handwriting.canWrite(expression);
    case 'speaking':
      // Kana solto tem a leitura em romaji e é curto demais para o reconhecimento.
      return !isPattern(expression) && /[ぁ-ヶ]/.test(reading);
    case 'building':
      return sentenceOf(fields) !== null;
  }
}

/** Modos que servem para pelo menos uma das notas. */
export const modesFor = (notes: Note[], handwriting: HandwritingLibrary): CardTemplate[] =>
  CARD_TEMPLATES.filter((template) => notes.some((note) => supportsMode(note, template, handwriting)));
