import { describe, expect, it } from 'vitest';
import type { NoteFields } from '../cards/Note';
import { relationRating } from './exerciseRating';
import { gradeRelation, RELATION_FIELDS, relationOf, relationOptions, wordsToText, type RelatedWord } from './relatedWords';

const word = (expression: string): RelatedWord => ({ expression, reading: `よみ${expression}`, meaning: `sentido ${expression}` });
const [fast, early, red, big] = [word('速い'), word('早い'), word('赤い'), word('大きい')];

const fields = (extra: Record<string, string>): NoteFields => ({ expression: '急', reading: 'きゅう', meaning: 'repentino', extra });
const extra = {
  [RELATION_FIELDS.relation]: 'synonym',
  [RELATION_FIELDS.right]: wordsToText([fast, early]),
  [RELATION_FIELDS.wrong]: wordsToText([red, big]),
};

describe('relacionar palavras', () => {
  it('lê as palavras da nota', () => {
    expect(relationOf(fields(extra))).toEqual({ relation: 'synonym', prompt: null, right: [fast, early], wrong: [red, big], tip: '' });
    expect(wordsToText([{ expression: 'あ', reading: 'あ', meaning: 'isto/aquilo' }])).toBe('あ|あ|isto,aquilo');
  });

  it('sem relação, sem resposta ou com poucas alternativas não há exercício', () => {
    expect(relationOf(fields({}))).toBeNull();
    expect(relationOf(fields({ ...extra, [RELATION_FIELDS.relation]: 'outra' }))).toBeNull();
    expect(relationOf(fields({ ...extra, [RELATION_FIELDS.right]: '' }))).toBeNull();
    expect(relationOf(fields({ ...extra, [RELATION_FIELDS.wrong]: wordsToText([red]) }))).toBeNull();
  });

  it('mistura certas e erradas', () => {
    const options = relationOptions(relationOf(fields(extra))!, () => 0);
    expect(options).toHaveLength(4);
    expect(options.slice(0, 2)).not.toEqual([fast, early]);
  });

  it('corrige: tudo certo, faltou uma ou escolheu errado', () => {
    const exercise = relationOf(fields(extra))!;
    const [a, b] = exercise.right as [RelatedWord, RelatedWord];
    const wrong = exercise.wrong[0]!;
    const grades = [[b, a], [a], [a, b, wrong], [wrong]].map((picked) => gradeRelation(picked, exercise));
    expect(grades.map((g) => g.correct)).toEqual([true, false, false, false]);
    expect(grades[1]).toEqual({ correct: false, missed: [b], mistaken: [] });
    expect(grades[3]).toEqual({ correct: false, missed: [a, b], mistaken: [wrong] });
    expect(grades.map(relationRating)).toEqual(['good', 'hard', 'again', 'again']);
  });
});
