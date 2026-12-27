import type { Note } from '../cards/Note';
import type { DeckPackage } from '../catalog/CatalogGateway';
import { sentenceOf } from '../exercises/buildSentence';
import { BLANK, gapOf, type GrammarGap } from '../exercises/grammarGap';
import { relationOf } from '../exercises/relatedWords';
import { spokenText } from '../exercises/SpeechSynthesizer';
import { shuffle } from '../shared/shuffle';
import { EXAM_SECTIONS, type ExamQuestion, type ExamSection } from './MockExam';
import { OPTIONS, alike, wrongOptions, type Choice } from './wrongOptions';

type Random = () => number;

/** Questões por seção, no máximo. */
const LIMITS: Record<ExamSection, number> = { language: 12, grammar: 6, reading: 6, listening: 6 };
/** Lugares garantidos para os sinônimos (言い換え類義 na prova): são poucos perto do vocabulário todo. */
const SYNONYMS = 3;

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
interface Draft extends Omit<ExamQuestion, 'options' | 'answer'> {
  source: string;
  right: string;
  /** Só é calculado para as questões sorteadas: comparar com o deck inteiro custa caro. */
  wrong: () => string[];
}

function vocabularyDrafts(notes: Note[], random: Random): Draft[] {
  const readings = notes.map(({ fields }): Choice => ({ source: fields.expression, option: fields.reading }));
  const meanings = notes.map(({ fields }): Choice => ({ source: fields.expression, option: fields.meaning }));
  return notes.map(({ fields: { expression } }, i): Draft => {
    const askReading = i % 2 === 0 && /\p{Script=Han}/u.test(expression);
    const pool = askReading ? readings : meanings;
    return {
      section: 'language', kind: askReading ? 'reading-of' : 'meaning-of', source: expression, prompt: expression, support: null,
      right: pool[i]!.option, wrong: () => wrongOptions(pool, pool[i]!, random, askReading),
    };
  });
}

/** Só com uma resposta certa entre as alternativas: as demais palavras da nota são de outro sentido. */
function synonymDrafts(notes: Note[], random: Random): Draft[] {
  return notes.flatMap(({ fields }): Draft[] => {
    const exercise = relationOf(fields);
    if (exercise?.relation !== 'synonym') return [];
    const { expression } = fields;
    const [right] = shuffle(exercise.right, random);
    const wrong = () => shuffle(exercise.wrong, random).slice(0, OPTIONS - 1).map((w) => w.expression);
    return [{ section: 'language', kind: 'synonym-of', source: expression, prompt: expression, support: null, right: right!.expression, wrong }];
  });
}

/** A lacuna fica na primeira partícula da frase. */
function particleGap({ fields }: Note): GrammarGap | null {
  const segments = sentenceOf(fields)?.segments ?? [];
  const at = segments.findIndex((s) => s in WRONG_PARTICLES);
  if (at < 0) return null;
  const right = segments[at]!;
  // As peças não trazem a pontuação do fim.
  const ending = fields.expression.slice(segments.join('').length);
  return { prompt: segments.map((s, i) => (i === at ? BLANK : s)).join('') + ending, right, wrong: WRONG_PARTICLES[right]! };
}

/** Gramática é sempre perguntada dentro de uma frase, como na prova: um padrão solto pode ter mais de um sentido. */
function grammarDrafts(notes: Note[]): Draft[] {
  return notes.flatMap((note): Draft[] => {
    const gap = gapOf(note.fields) ?? particleGap(note);
    const [source, support] = sentencePair(note) ?? [];
    if (!gap || !source || !support) return [];
    return [{ section: 'grammar', kind: 'fill-blank', source, prompt: gap.prompt, support, right: gap.right, wrong: () => gap.wrong }];
  });
}

/** Frases inteiras: o exemplo da nota ou a própria nota, quando ela é uma frase. */
function sentencePair({ fields }: Note): [string, string] | null {
  if (sentenceOf(fields)) return [fields.expression, fields.meaning];
  const { example, translation } = fields.extra;
  return example && translation ? [example, translation] : null;
}

function readingDrafts(notes: Note[], random: Random): Draft[] {
  const pool = notes.map(sentencePair).filter((p) => p !== null).map(([source, option]): Choice => ({ source, option }));
  return pool.map((right): Draft => ({
    section: 'reading', kind: 'translation-of', source: right.source, prompt: right.source, support: null,
    right: right.option, wrong: () => wrongOptions(pool, right, random),
  }));
}

/** Palavras e frases só ouvidas; as alternativas são do mesmo tipo, para o tamanho não entregar a certa. */
function listeningDrafts(notes: Note[], random: Random): Draft[] {
  const pool = notes.filter((n) => !/^[〜～]/.test(n.fields.expression))
    .map(({ fields }) => ({ source: fields.expression, option: fields.meaning, sound: spokenText(fields) }));
  return pool.map((right): Draft => ({
    section: 'listening', kind: 'heard-meaning', source: right.source, prompt: right.sound, support: null,
    right: right.option, wrong: () => wrongOptions(pool, right, random),
  }));
}

/** null quando faltam alternativas. */
function finish({ section, kind, prompt, support, right, wrong }: Draft, random: Random): ExamQuestion | null {
  const options = shuffle([right, ...wrong()], random);
  if (options.length < OPTIONS) return null;
  return { section, kind, prompt, support, options, answer: options.indexOf(right) };
}

/** Monta as questões de um nível com o conteúdo dos decks oficiais dele. `audio`: há voz para a audição? */
export function buildQuestions(packages: DeckPackage[], random: Random, audio: boolean): ExamQuestion[] {
  const drafts = packages.flatMap(({ deck, notes }) => {
    const language = deck.category === 'kanji' || deck.category === 'vocabulary';
    const main = language ? [...vocabularyDrafts(notes, random), ...synonymDrafts(notes, random)] : deck.category === 'grammar' ? grammarDrafts(notes) : [];
    // Um kanji solto tem várias leituras: ouvir uma delas não diz qual é ele.
    const heard = audio && deck.category !== 'kanji' ? listeningDrafts(notes, random) : [];
    return [...main, ...readingDrafts(notes, random), ...heard];
  });
  const mixed = shuffle(drafts, random);
  const isSynonym = ({ kind }: { kind: ExamQuestion['kind'] }) => kind === 'synonym-of';
  const ordered = [...mixed.filter(isSynonym).slice(0, SYNONYMS), ...mixed.filter((d) => !isSynonym(d))];
  const used: string[] = [];
  return EXAM_SECTIONS.flatMap((section) => {
    const picked: ExamQuestion[] = [];
    for (const draft of ordered) {
      if (picked.length === LIMITS[section]) break;
      if (draft.section !== section || used.some((source) => alike(source, draft.source))) continue;
      const question = finish(draft, random);
      if (!question) continue;
      used.push(draft.source);
      picked.push(question);
    }
    // Como na prova, os sinônimos fecham a seção.
    return [...picked.filter((q) => !isSynonym(q)), ...picked.filter(isSynonym)];
  });
}
