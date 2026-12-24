import type { NoteFields } from '../cards/Note';
import type { AnkiNoteType } from './AnkiPackage';
import { fieldsFromHitaru, isHitaruNoteType } from './hitaruNoteType';
import { cleanText, furiganaReading } from './text';

/** Qual campo do tipo de nota vira cada parte do card (posição, ou null se não há). */
export interface FieldMapping {
  expression: number;
  reading: number | null;
  meaning: number | null;
}

const NAMES = {
  expression: /expression|word|vocab|kanji|japanese|sentence|front|frente|palavra|express|単語|表現|漢字|日本語/i,
  reading: /reading|kana|furigana|leitura|pronun|読み|よみ/i,
  meaning: /meaning|english|translat|definition|gloss|back|verso|signific|tradu|意味|訳/i,
};

const JAPANESE = /[ぁ-ヿ㐀-鿿]/;
const KANJI = /[㐀-鿿]/;

interface FieldStats {
  index: number;
  name: string;
  /** Frações das amostras. */
  filled: number;
  japanese: number;
  kanji: number;
  words: number;
}

function statsOf(type: AnkiNoteType, samples: string[][]): FieldStats[] {
  const total = Math.max(1, samples.length);
  return type.fields.map((name, index) => {
    const texts = samples.map((fields) => cleanText(fields[index] ?? ''));
    const share = (test: (text: string) => boolean) => texts.filter(test).length / total;
    return {
      index,
      name,
      filled: share((t) => t !== ''),
      japanese: share((t) => JAPANESE.test(t)),
      kanji: share((t) => KANJI.test(t)),
      words: share((t) => /\p{L}{2,}/u.test(t) && !JAPANESE.test(t)),
    };
  });
}

/** O de maior nota; em empate, o primeiro. null se nenhum passa de zero. */
function best(fields: FieldStats[], score: (f: FieldStats) => number): FieldStats | null {
  const top = fields.reduce<FieldStats | null>((a, b) => (a && score(a) >= score(b) ? a : b), null);
  return top && score(top) > 0 ? top : null;
}

const named = (f: FieldStats, role: keyof typeof NAMES) => (NAMES[role].test(f.name) ? 1 : 0);

/** Sugere os campos pelo nome e pelo conteúdo de algumas notas. O usuário pode trocar. */
export function guessMapping(type: AnkiNoteType, samples: string[][]): FieldMapping {
  const stats = statsOf(type, samples);
  const isReading = (f: FieldStats) => named(f, 'reading') === 1;
  const expression =
    best(stats, (f) => (isReading(f) ? 0 : f.japanese * (2 * named(f, 'expression') + 1 + f.kanji))) ?? best(stats, (f) => f.filled);
  const rest = stats.filter((f) => f.index !== expression?.index);
  const reading = best(rest, (f) => f.japanese * (2 * named(f, 'reading') + (f.kanji < 0.1 ? 0.5 : 0)) - 0.25);
  const meaning = best(
    rest.filter((f) => f.index !== reading?.index),
    (f) => f.words * (2 * named(f, 'meaning') + 1) + 0.1 * f.filled * named(f, 'meaning'),
  );
  return { expression: expression?.index ?? 0, reading: reading?.index ?? null, meaning: meaning?.index ?? null };
}

/** Conteúdo do card no app. Os demais campos com texto ficam em `extra`. */
export function mapFields(type: AnkiNoteType, raw: string[], mapping: FieldMapping): NoteFields {
  if (isHitaruNoteType(type)) return fieldsFromHitaru(type, raw);
  const at = (index: number | null) => (index === null ? '' : (raw[index] ?? ''));
  const used = [mapping.expression, mapping.reading, mapping.meaning];
  const others = type.fields.flatMap((name, i) => {
    const text = used.includes(i) ? '' : cleanText(raw[i] ?? '');
    return text ? [[name, text] as const] : [];
  });
  const readingSource = at(mapping.reading);
  return {
    // Nota só de imagem ou áudio: melhor um traço do que um card em branco.
    expression: cleanText(at(mapping.expression)) || others[0]?.[1] || '—',
    reading: furiganaReading(readingSource) || cleanText(readingSource) || furiganaReading(at(mapping.expression)),
    meaning: cleanText(at(mapping.meaning)),
    extra: Object.fromEntries(others),
  };
}
