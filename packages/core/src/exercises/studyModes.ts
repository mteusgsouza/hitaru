import { CARD_TEMPLATES, type CardTemplate } from '../cards/Card';
import type { Note, NoteFields } from '../cards/Note';
import { sentenceOf } from './buildSentence';
import type { HandwritingLibrary } from './HandwritingLibrary';
import { relationOf } from './relatedWords';

/** Escrever à mão é exercício de palavra, não de frase inteira. */
const MAX_WRITING_CHARS = 4;

/** "〜てもいい" é um padrão, não algo que se diga ou escreva sozinho. */
const isPattern = (text: string) => /^[〜～]/.test(text);

type Requirement = (fields: NoteFields, handwriting: HandwritingLibrary) => boolean;

const REQUIREMENTS: Record<CardTemplate, Requirement> = {
  recognition: () => true,
  // A frente do card é o significado: sem ele, apareceria em branco.
  recall: ({ meaning }) => meaning.trim() !== '',
  writing: ({ expression }, handwriting) =>
    !isPattern(expression) && [...expression].length <= MAX_WRITING_CHARS && handwriting.canWrite(expression),
  // Kana solto tem a leitura em romaji e é curto demais para o reconhecimento.
  speaking: ({ expression, reading }) => !isPattern(expression) && /[ぁ-ヶ]/.test(reading),
  building: (fields) => sentenceOf(fields) !== null,
  listening: ({ expression }) => !isPattern(expression) && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(expression),
  relating: (fields) => relationOf(fields) !== null,
};

/** A nota tem o conteúdo que o modo precisa? Um modo de uma versão mais nova do app não serve. */
export const supportsMode = ({ fields }: Note, template: CardTemplate, handwriting: HandwritingLibrary): boolean =>
  REQUIREMENTS[template]?.(fields, handwriting) ?? false;

/** Modos que servem para pelo menos uma das notas. */
export const modesFor = (notes: Note[], handwriting: HandwritingLibrary): CardTemplate[] =>
  CARD_TEMPLATES.filter((template) => notes.some((note) => supportsMode(note, template, handwriting)));
