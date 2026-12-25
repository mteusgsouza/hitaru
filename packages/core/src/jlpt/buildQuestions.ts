import type { Note } from '../cards/Note';
import type { DeckPackage } from '../catalog/CatalogGateway';
import { sentenceOf } from '../exercises/buildSentence';
import { spokenText } from '../exercises/SpeechSynthesizer';
import { shuffle } from '../shared/shuffle';
import { BLANK, EXAM_SECTIONS, type ExamQuestion, type ExamSection } from './MockExam';

type Random = () => number;

const OPTIONS = 4;
/** Questões por seção, no máximo. */
const LIMITS: Record<ExamSection, number> = { language: 12, grammar: 6, reading: 6, listening: 6 };

/**
 * Partículas erradas para cada lacuna. Ficam de fora as que também caberiam na frase
 * (へ no lugar de に, が no lugar de は...).
 */
const WRONG_PARTICLES: Record<string, string[]> = {
  を: ['に', 'で', 'と'],
  に: ['を', 'で', 'が'],
  で: ['を', 'へ', 'が'],
  へ: ['を', 'で', 'が'],
  は: ['を', 'で', 'へ'],
  が: ['を', 'で', 'へ'],
};

/** `source` é a frase ou palavra inteira: a mesma não aparece em duas questões. */
type Draft = Omit<ExamQuestion, 'options' | 'answer'> & { source: string; right: string; wrong: string[] };

/** Alternativas erradas tiradas das outras notas, sem repetir a certa nem entre si. */
function wrongFrom(pool: string[], right: string, random: Random): string[] {
  return shuffle([...new Set(pool)].filter((o) => o && o !== right), random).slice(0, OPTIONS - 1);
}

function vocabularyDrafts(notes: Note[], random: Random): Draft[] {
  const readings = notes.map((n) => n.fields.reading);
  const meanings = notes.map((n) => n.fields.meaning);
  return notes.map(({ fields: { expression, reading, meaning } }, i): Draft => {
    const askReading = i % 2 === 0 && /\p{Script=Han}/u.test(expression);
    const [kind, right, pool] = askReading
      ? (['reading-of', reading, readings] as const)
      : (['meaning-of', meaning, meanings] as const);
    const wrong = wrongFrom(pool, right, random);
    return { section: 'language', kind, source: expression, prompt: expression, support: null, right, wrong };
  });
}

function blankDraft(note: Note): Draft | null {
  const segments = sentenceOf(note.fields)?.segments ?? [];
  const at = segments.findIndex((s) => s in WRONG_PARTICLES);
  if (at < 0) return null;
  const right = segments[at]!;
  const prompt = segments.map((s, i) => (i === at ? BLANK : s)).join('');
  const { expression: source, meaning: support } = note.fields;
  return { section: 'grammar', kind: 'fill-blank', source, prompt, support, right, wrong: WRONG_PARTICLES[right]! };
}

function grammarDrafts(notes: Note[], random: Random): Draft[] {
  const meanings = notes.filter((n) => !sentenceOf(n.fields)).map((n) => n.fields.meaning);
  return notes.flatMap((note): Draft[] => {
    if (sentenceOf(note.fields)) return [blankDraft(note)].filter((d) => d !== null);
    const { expression, meaning } = note.fields;
    const wrong = wrongFrom(meanings, meaning, random);
    return [{ section: 'grammar', kind: 'meaning-of', source: expression, prompt: expression, support: null, right: meaning, wrong }];
  });
}

/** Frases inteiras: o exemplo da nota ou a própria nota, quando ela é uma frase. */
function sentencePair({ fields }: Note): [string, string] | null {
  if (sentenceOf(fields)) return [fields.expression, fields.meaning];
  const { example, translation } = fields.extra;
  return example && translation ? [example, translation] : null;
}

function readingDrafts(notes: Note[], random: Random): Draft[] {
  const pairs = notes.map(sentencePair).filter((p) => p !== null);
  const translations = pairs.map(([, translation]) => translation);
  return pairs.map(([prompt, right]): Draft => {
    const wrong = wrongFrom(translations, right, random);
    return { section: 'reading', kind: 'translation-of', source: prompt, prompt, support: null, right, wrong };
  });
}

/** Palavras e frases só ouvidas; as alternativas são do mesmo tipo, para o tamanho não entregar a certa. */
function listeningDrafts(notes: Note[], random: Random): Draft[] {
  const meanings = notes.map((n) => n.fields.meaning);
  return notes.filter((n) => !/^[〜～]/.test(n.fields.expression)).map(({ fields }): Draft => {
    const wrong = wrongFrom(meanings, fields.meaning, random);
    const [source, prompt, right] = [fields.expression, spokenText(fields), fields.meaning];
    return { section: 'listening', kind: 'heard-meaning', source, prompt, support: null, right, wrong };
  });
}

function finish({ section, kind, prompt, support, right, wrong }: Draft, random: Random): ExamQuestion {
  const options = shuffle([right, ...wrong], random);
  return { section, kind, prompt, support, options, answer: options.indexOf(right) };
}

/** Monta as questões de um nível com o conteúdo dos decks oficiais dele. `audio`: há voz para a audição? */
export function buildQuestions(packages: DeckPackage[], random: Random, audio: boolean): ExamQuestion[] {
  const drafts = packages.flatMap(({ deck, notes }) => {
    const language = deck.category === 'kanji' || deck.category === 'vocabulary';
    const main = language ? vocabularyDrafts(notes, random) : deck.category === 'grammar' ? grammarDrafts(notes, random) : [];
    // Um kanji solto tem várias leituras: ouvir uma delas não diz qual é ele.
    const heard = audio && deck.category !== 'kanji' ? listeningDrafts(notes, random) : [];
    return [...main, ...readingDrafts(notes, random), ...heard];
  });
  const complete = shuffle(drafts.filter((d) => d.wrong.length === OPTIONS - 1), random);
  const used = new Set<string>();
  return EXAM_SECTIONS.flatMap((section) => {
    const picked: Draft[] = [];
    for (const draft of complete) {
      if (picked.length === LIMITS[section]) break;
      if (draft.section !== section || used.has(draft.source)) continue;
      used.add(draft.source);
      picked.push(draft);
    }
    return picked.map((draft) => finish(draft, random));
  });
}
