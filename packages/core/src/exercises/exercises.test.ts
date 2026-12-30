import { describe, expect, it } from 'vitest';
import type { Note, NoteFields } from '../cards/Note';
import type { DeckId } from '../shared/ids';
import { FakeHandwriting } from '../testing/fakeExercises';
import { aNote } from '../testing/fixtures';
import { shuffle } from '../shared/shuffle';
import { buildTiles, gradeSentence, sentenceOf } from './buildSentence';
import { buildingRating, writingRating } from './exerciseRating';
import { gradeSpeech, matchesAnswer } from './matchesAnswer';
import { spokenText } from './SpeechSynthesizer';
import { modesFor } from './studyModes';

const fields = (over: Partial<NoteFields> = {}): NoteFields => ({
  expression: '図書館',
  reading: 'としょかん',
  meaning: 'biblioteca',
  extra: {},
  ...over,
});

describe('matchesAnswer', () => {
  it('aceita a expressão ou a leitura', () => {
    expect(matchesAnswer('図書館', fields())).toBe('expression');
    expect(matchesAnswer('としょかん', fields())).toBe('reading');
    expect(matchesAnswer('学校', fields())).toBeNull();
    expect(matchesAnswer('。', fields())).toBeNull();
  });

  it('ignora espaços, pontuação e a diferença entre katakana e hiragana', () => {
    const phrase = fields({ expression: 'また明日ね', reading: 'また あした ね' });
    expect(matchesAnswer('またあしたね。', phrase)).toBe('reading');
    expect(matchesAnswer('トショカン', fields())).toBe('reading');
    expect(matchesAnswer('らーめん', fields({ expression: 'ラーメン', reading: 'ラーメン' }))).toBe('expression');
  });

  it('aceita qualquer uma das leituras, mas não as duas juntas', () => {
    const water = fields({ expression: '水', reading: 'すい・みず' });
    expect(matchesAnswer('みず', water)).toBe('reading');
    expect(matchesAnswer('すい', water)).toBe('reading');
    expect(matchesAnswer('すいみず', water)).toBeNull();
  });

  it('procura o acerto em todas as transcrições', () => {
    expect(gradeSpeech(['都市', 'としょかん'], fields())).toEqual({ heard: 'としょかん', match: 'reading' });
    expect(gradeSpeech(['都市', '年'], fields())).toEqual({ heard: '都市', match: null });
  });
});

const extra = {
  segments: '朝|パン|を|食べます',
  acceptedAnswers: 'パン|を|朝|食べます',
  distractors: 'が|食べました',
};
const exercise = sentenceOf(fields({ extra }))!;

describe('spokenText', () => {
  it('lê a palavra pela leitura e a frase pelo texto normal', () => {
    expect(spokenText(fields())).toBe('としょかん');
    expect(spokenText(fields({ expression: '水', reading: 'すい・みず' }))).toBe('水');
    expect(spokenText(fields({ expression: 'あ', reading: 'a' }))).toBe('あ');
    expect(spokenText(fields({ expression: '私は行く。', reading: 'わたし は いく' }))).toBe('私は行く。');
  });
});

describe('montar frases', () => {
  it('lê as peças dos campos da nota', () => {
    expect(exercise.accepted).toEqual([['朝', 'パン', 'を', '食べます'], ['パン', 'を', '朝', '食べます']]);
    expect(sentenceOf(fields())).toBeNull();
  });

  it('embaralha sem perder peças nem entregar a resposta pronta', () => {
    const tiles = buildTiles(exercise, () => 0.999); // sorteio que mantém a ordem
    expect(tiles.map((t) => t.text).sort()).toEqual([...exercise.segments, ...exercise.distractors].sort());
    expect(new Set(tiles.map((t) => t.id)).size).toBe(6);
    expect(tiles.map((t) => t.text).join('')).not.toMatch(/^朝パンを食べます/);
    expect(shuffle([1, 2, 3], () => 0)).toEqual([2, 3, 1]);
  });

  it('aceita qualquer ordem certa e mostra as outras', () => {
    expect(gradeSentence(['パン', 'を', '朝', '食べます'], exercise.accepted)).toEqual({
      correct: true,
      alternatives: ['朝パンを食べます'],
    });
  });

  it('aponta a peça errada em relação à resposta mais próxima', () => {
    const hint = (words: string[]) => {
      const grade = gradeSentence(words, exercise.accepted);
      return grade.correct ? null : grade.hint;
    };
    expect(hint(['朝', 'パン', 'が', '食べます'])).toEqual({ kind: 'replace', position: 2, expected: 'を', got: 'が' });
    expect(hint(['パン', 'を', '朝', '食べました'])).toMatchObject({ position: 3, expected: '食べます' });
    expect(hint(['朝', 'パン', 'を'])).toEqual({ kind: 'missing', expected: '食べます' });
    expect(hint(['朝', 'パン', 'を', '食べます', 'が'])).toEqual({ kind: 'extra', got: 'が' });
  });
});

describe('nota do exercício', () => {
  it('erro volta logo; escrita com guia só vale "bom" em card novo', () => {
    expect([buildingRating(0), buildingRating(1)]).toEqual(['good', 'again']);
    expect(writingRating(0, true, 'new')).toBe('good');
    expect(writingRating(0, true, 'review')).toBe('hard');
    expect(writingRating(0, false, 'review')).toBe('good');
    expect(writingRating(2, false, 'new')).toBe('again');
  });
});

describe('modesFor', () => {
  const modes = (over: Partial<NoteFields>) => {
    const note: Note = { ...aNote('d' as DeckId, 1), fields: fields(over) };
    return modesFor([note], new FakeHandwriting());
  };

  it('oferece só o que o conteúdo permite', () => {
    expect(modes({})).toEqual(['recognition', 'recall', 'writing', 'speaking', 'listening']);
    expect(modes({ meaning: ' ' })).toEqual(['recognition', 'writing', 'speaking', 'listening']);
    expect(modes({ expression: 'あ', reading: 'a' })).toEqual(['recognition', 'recall', 'writing', 'listening']);
    expect(modes({ expression: '〜ながら', reading: 'ながら' })).toEqual(['recognition', 'recall']);
    expect(modes({ expression: '朝パンを食べます', extra })).toEqual(['recognition', 'recall', 'speaking', 'building', 'listening']);
  });
});
