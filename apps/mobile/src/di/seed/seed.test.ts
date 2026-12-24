import { sentenceOf, StartMockExam } from '@hitaru/core';
import { FakeCatalog, FakeVoice } from '@hitaru/core/testing';
import { bundledHandwriting } from '@hitaru/handwriting';
import { seedCatalog } from './catalog';

const catalog = seedCatalog();
const deck = (id: string) => catalog.find((p) => p.deck.id === id)!;

describe('catálogo de desenvolvimento', () => {
  it('kana, kanji e vocabulário têm todos os traços', () => {
    const words = catalog.filter((p) => p.deck.category !== 'grammar').flatMap((p) => p.notes.map((n) => n.fields.expression));
    expect(words.filter((word) => !bundledHandwriting.canWrite(word))).toEqual([]);
  });

  it.each(catalog.map((p) => [p.deck.title, p] as const))('%s: textos completos, sem repetição', (_, { deck: { category }, notes }) => {
    const fields = notes.map((n) => n.fields);
    expect(new Set(fields.map((f) => `${f.expression}/${f.reading}`)).size).toBe(notes.length);
    for (const { expression, reading, meaning, extra } of fields) {
      expect([expression, reading, meaning].every((text) => text && text === text.trim())).toBe(true);
      if (category !== 'kana') expect(reading).toMatch(/^[ぁ-ゖァ-ヶー・ ]+$/);
      expect(!extra.example).toBe(!extra.translation);
    }
  });

  it('os itens que já existiam continuam na mesma posição', () => {
    const at = (id: string, i: number) => deck(id).notes.find((n) => n.id === `${id}-${i}`)?.fields.expression;
    expect([at('official-core-2k', 0), at('official-core-2k', 19)]).toEqual(['食べる', '楽しい']);
    expect([at('official-kanji-n5', 0), at('official-kanji-n5', 19)]).toEqual(['日', '本']);
    expect([at('official-grammar-n4', 0), at('official-grammar-n4', 9)]).toEqual(['〜てもいい', '〜かもしれない']);
  });

  it('nos temas, toda palavra vem numa frase', () => {
    const themes = catalog.filter((p) => p.deck.tags.includes('tema'));
    expect(themes).toHaveLength(7);
    expect(themes.flatMap((p) => p.notes).every((n) => n.fields.extra.example)).toBe(true);
  });

  it('as peças de cada frase formam a própria frase, em qualquer ordem aceita', () => {
    for (const { fields } of deck('official-sentences-n5').notes) {
      const { segments, accepted } = sentenceOf(fields)!;
      expect(fields.expression.replace('。', '')).toBe(segments.join(''));
      for (const answer of accepted) expect([...answer].sort()).toEqual([...segments].sort());
    }
  });

  it.each(['N5', 'N4'] as const)('o simulado %s tem as quatro seções', async (level) => {
    const exam = await new StartMockExam({ catalog: new FakeCatalog(catalog), voice: new FakeVoice() }).execute(level);
    expect(new Set(exam.questions.map((q) => q.section)).size).toBe(4);
    expect(exam.questions).toHaveLength(30);
  });
});
